import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { PAGE_SIZE, slugify, type Word } from "./site";

/**
 * Every read below is cached and tagged "words". The sync job calls
 * /api/revalidate after adding words, so pages refresh on demand.
 * cacheLife("days") is a safety net if that call ever fails.
 */

type Row = {
  slug: string;
  word: string;
  pronunciation: string;
  meaning: string;
  bangla_meaning: string;
  nuance: string;
  synonyms: string[];
  difficulty: string;
  categories: string[];
  example: string;
  date_added: Date | string | null;
};

export const toWord = (r: Row): Word => ({
  slug: r.slug,
  word: r.word,
  pronunciation: r.pronunciation,
  meaning: r.meaning,
  banglaMeaning: r.bangla_meaning,
  nuance: r.nuance,
  synonyms: r.synonyms,
  difficulty: r.difficulty,
  categories: r.categories,
  example: r.example,
  dateAdded: r.date_added ? new Date(r.date_added).toISOString().slice(0, 10) : null,
});

// Column list shared by every query. Never selects the embedding.
const COLS = `slug, word, pronunciation, meaning, bangla_meaning, nuance, synonyms, difficulty, categories, example, date_added`;

export async function getWord(slug: string): Promise<Word | null> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  const rows = await db()<Row[]>`select ${db().unsafe(COLS)} from words where slug = ${slug}`;
  return rows[0] ? toWord(rows[0]) : null;
}

export async function getWordCount(): Promise<number> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  const [r] = await db()`select count(*)::int as n from words`;
  return r.n;
}

export async function getRecentWords(n: number): Promise<Word[]> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  const rows = await db()<Row[]>`
    select ${db().unsafe(COLS)} from words
    order by date_added desc nulls last, added_seq limit ${n}`;
  return rows.map(toWord);
}

/** Slugs to prerender at build. Everything else renders on first visit, then is cached. */
export async function getStaticSlugs(n: number): Promise<string[]> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  const rows = await db()`
    select slug from words order by date_added desc nulls last, added_seq limit ${n}`;
  return rows.map((r) => r.slug as string);
}

export type Letter = { letter: string; slug: string; count: number };

export async function getLetters(): Promise<Letter[]> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  const rows = await db()`
    select initial, count(*)::int as n from words group by initial order by initial`;
  return rows.map((r) => ({
    letter: r.initial as string,
    slug: r.initial === "#" ? "other" : (r.initial as string).toLowerCase(),
    count: r.n as number,
  }));
}

export type Page = { words: Word[]; total: number; page: number; pages: number };

export async function getLetterPage(letterSlug: string, page: number): Promise<Page> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  const initial = letterSlug === "other" ? "#" : letterSlug.toUpperCase();
  const sql = db();
  const [{ n }] = await sql`select count(*)::int as n from words where initial = ${initial}`;
  const rows = await sql<Row[]>`
    select ${sql.unsafe(COLS)} from words where initial = ${initial}
    order by word, slug limit ${PAGE_SIZE} offset ${(page - 1) * PAGE_SIZE}`;
  return { words: rows.map(toWord), total: n, page, pages: Math.max(1, Math.ceil(n / PAGE_SIZE)) };
}

export type Category = { slug: string; name: string; count: number };

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  const rows = await db()`
    select c as name, count(*)::int as n from words, unnest(categories) c
    group by c order by n desc, c`;
  return rows.map((r) => ({ slug: slugify(r.name as string), name: r.name as string, count: r.n as number }));
}

export async function getCategoryPage(name: string, page: number): Promise<Page> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  const sql = db();
  const [{ n }] = await sql`select count(*)::int as n from words where categories @> ${[name]}`;
  const rows = await sql<Row[]>`
    select ${sql.unsafe(COLS)} from words where categories @> ${[name]}
    order by word, slug limit ${PAGE_SIZE} offset ${(page - 1) * PAGE_SIZE}`;
  return { words: rows.map(toWord), total: n, page, pages: Math.max(1, Math.ceil(n / PAGE_SIZE)) };
}

export async function getRelatedWords(slug: string, categories: string[], n = 5): Promise<Word[]> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  if (!categories.length) return [];
  const sql = db();
  // Most shared categories first; the hash gives a stable, varied tie-break per word.
  const rows = await sql<Row[]>`
    select ${sql.unsafe(COLS)} from words
    where slug <> ${slug} and categories && ${categories}
    order by cardinality(array(select unnest(categories) intersect select unnest(${categories}::text[]))) desc,
             md5(slug || ${slug})
    limit ${n}`;
  return rows.map(toWord);
}

export const SITEMAP_CHUNK = 40000;

export async function getSitemapChunks(): Promise<number> {
  const n = await getWordCount();
  return Math.max(1, Math.ceil(n / SITEMAP_CHUNK));
}

export async function getSitemapSlugs(chunk: number): Promise<{ slug: string; dateAdded: string | null }[]> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  const rows = await db()`
    select slug, date_added from words order by added_seq
    limit ${SITEMAP_CHUNK} offset ${chunk * SITEMAP_CHUNK}`;
  return rows.map((r) => ({
    slug: r.slug as string,
    dateAdded: r.date_added ? new Date(r.date_added).toISOString().slice(0, 10) : null,
  }));
}

export async function getLastUpdated(): Promise<string | null> {
  "use cache";
  cacheLife("days");
  cacheTag("words");
  const [r] = await db()`select max(date_added) as d from words`;
  return r.d ? new Date(r.d).toISOString().slice(0, 10) : null;
}
