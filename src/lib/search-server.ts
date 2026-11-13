import "server-only";
import { db } from "./db";
import { toWord } from "./words";
import type { Word } from "./site";

const RESULT_COUNT = 5;
const CANDIDATES = 40;
const MIN_SIMILARITY = 0.12;
const KEYWORD_WEIGHT = 0.15;

/** "grief and loss" -> 'grief | loss'. Any term can match; Postgres drops stop words itself. */
function orQuery(q: string): string | null {
  const terms = [...new Set(q.toLowerCase().match(/[a-z]{3,}/g) ?? [])].slice(0, 12);
  return terms.length ? terms.join(" | ") : null;
}

export type SearchResult = { word: Word; score: number };

const COLS = `w.slug, w.word, w.pronunciation, w.meaning, w.bangla_meaning, w.nuance, w.synonyms, w.difficulty, w.categories, w.example, w.date_added`;

/** Keyword-only ranking. Fast path shown while the browser loads its model. */
export async function searchKeywords(q: string): Promise<SearchResult[]> {
  const tsq = orQuery(q);
  if (!tsq) return [];
  const sql = db();
  const rows = await sql`
    with query as (select to_tsquery('english', ${tsq}) as tsq)
    select ${sql.unsafe(COLS)},
           ts_rank(w.fts, query.tsq) / nullif(max(ts_rank(w.fts, query.tsq)) over (), 0) as score
    from words w, query
    where w.fts @@ query.tsq
    order by ts_rank(w.fts, query.tsq) desc
    limit ${RESULT_COUNT}`;
  return rows.map((r) => ({ word: toWord(r as never), score: Number(r.score ?? 0) }));
}

/**
 * Meaning-based ranking. The browser embeds the query; Postgres finds the nearest
 * words through the HNSW index, then keyword hits give a small boost.
 */
export async function searchSemantic(q: string, embedding: number[]): Promise<SearchResult[]> {
  const sql = db();
  // The vector must be inlined (not read from a CTE column) or Postgres skips the HNSW index.
  const V = sql`${`[${embedding.join(",")}]`}::halfvec(384)`;
  const tsq = orQuery(q) ?? "zzzzqqqq";
  const rows = await sql`
    with near as (
      select w.slug from words w order by w.embedding <=> ${V} limit ${CANDIDATES}
    ),
    kw as (
      select w.slug, ts_rank(w.fts, to_tsquery('english', ${tsq})) as r
      from words w where w.fts @@ to_tsquery('english', ${tsq}) order by r desc limit ${CANDIDATES}
    ),
    cand as (select slug from near union select slug from kw)
    select ${sql.unsafe(COLS)},
           1 - (w.embedding <=> ${V}) as sim,
           coalesce(kw.r / nullif(max(kw.r) over (), 0), 0) as kwscore
    from cand
    join words w on w.slug = cand.slug
    left join kw on kw.slug = w.slug
    where 1 - (w.embedding <=> ${V}) >= ${MIN_SIMILARITY}
    order by (1 - (w.embedding <=> ${V})) + ${KEYWORD_WEIGHT} * coalesce(kw.r / nullif(max(kw.r) over (), 0), 0) desc
    limit ${RESULT_COUNT}`;
  return rows.map((r) => ({
    word: toWord(r as never),
    score: Number(r.sim) + KEYWORD_WEIGHT * Number(r.kwscore ?? 0),
  }));
}
