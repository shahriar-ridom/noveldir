// Pulls the published Google Doc, parses the vocabulary tables, and upserts
// new or changed words into Postgres. Only new or changed words are embedded.
// Never invents words and never deletes. Run: npm run sync
import { createHash } from "node:crypto";
import { load } from "cheerio";
import postgres from "postgres";
import { pipeline } from "@huggingface/transformers";

const DOC_URL = process.env.WORDS_DOC_URL;
if (!DOC_URL) throw new Error("WORDS_DOC_URL is not set");
const MODEL = "Xenova/all-MiniLM-L6-v2";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
const sql = postgres(process.env.DATABASE_URL, { max: 2, prepare: false, onnotice: () => {} });

const sha = (s) => createHash("sha1").update(s).digest("hex").slice(0, 16);
const clean = (s) => s.replace(/\s+/g, " ").trim();
const list = (s) => s.split(/[,;]/).map(clean).filter(Boolean);
const cats = (s) => s.split(/\s*\/\s*/).map(clean).filter(Boolean);
const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function parse(html) {
  const $ = load(html);
  const words = [];
  const skipped = [];
  $("table").each((_, table) => {
    const rows = $(table).find("tr").toArray();
    if (rows.length < 2) return;
    const header = $(rows[0])
      .find("th,td")
      .toArray()
      .map((c) => clean($(c).text()).toLowerCase());
    const i = (n) => header.indexOf(n);
    const idx = {
      word: i("word"),
      pronunciation: i("pronunciation"),
      meaning: i("meaning"),
      bangla: i("bangla meaning"),
      nuance: i("nuance"),
      synonyms: i("synonyms"),
      difficulty: i("difficulty"),
      category: i("category"),
      example: i("example"),
      date: i("date added"),
    };
    // Vocabulary tables only: these three columns must exist.
    if (idx.word < 0 || idx.meaning < 0 || idx.example < 0) return;
    for (const row of rows.slice(1)) {
      const cells = $(row)
        .find("td")
        .toArray()
        .map((c) =>
          clean(
            $(c)
              .find("p")
              .toArray()
              .map((p) => $(p).text())
              .join(" ") || $(c).text(),
          ),
        );
      const get = (n) => (n >= 0 ? (cells[n] ?? "") : "");
      const word = get(idx.word);
      const meaning = get(idx.meaning);
      const example = get(idx.example).replace(/^["“]|["”]$/g, "");
      const slug = slugify(word);
      // A real word is short. A long one means other content was pasted into the
      // Word cell, and its index row would be too big for Postgres.
      if (word.length > 80) {
        skipped.push(`${word.slice(0, 40)}...`);
        continue;
      }
      if (!slug || !meaning || !example) {
        skipped.push(word || "(empty row)");
        continue;
      }
      const date = get(idx.date);
      words.push({
        slug,
        word,
        pronunciation: get(idx.pronunciation),
        meaning,
        bangla_meaning: get(idx.bangla),
        nuance: get(idx.nuance),
        synonyms: list(get(idx.synonyms)),
        difficulty: get(idx.difficulty),
        categories: cats(get(idx.category)),
        example,
        date_added: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
      });
    }
  });
  return { words, skipped };
}

const embedText = (w) =>
  [
    `${w.word}. ${w.meaning}`,
    w.nuance,
    w.synonyms.length ? `Similar: ${w.synonyms.join(", ")}.` : "",
    w.categories.length ? `Used for: ${w.categories.join(", ")}.` : "",
    w.example,
  ]
    .filter(Boolean)
    .join(" ");

const res = await fetch(DOC_URL, { headers: { "user-agent": "writers-vocabulary-sync" } });
if (!res.ok) throw new Error(`Doc fetch failed: ${res.status}`);
const { words: parsed, skipped } = parse(await res.text());

const seen = new Set();
const fetched = parsed.filter((w) => {
  if (seen.has(w.slug)) {
    console.warn(`Duplicate in doc, keeping first: ${w.word}`);
    return false;
  }
  seen.add(w.slug);
  return true;
});

const existing = new Map(
  (await sql`select slug, row_hash, embed_hash from words`).map((r) => [r.slug, r]),
);

// Safety net: a broken fetch or changed doc layout must not touch the bank.
if (fetched.length === 0 || (existing.size > 0 && fetched.length < existing.size * 0.5)) {
  throw new Error(
    `Parsed ${fetched.length} words but the database has ${existing.size}. Doc layout may have changed. Aborting.`,
  );
}

const todo = [];
for (const w of fetched) {
  const row_hash = sha(JSON.stringify(w));
  const embed_hash = sha(MODEL + embedText(w));
  const prev = existing.get(w.slug);
  if (prev?.row_hash === row_hash) continue;
  todo.push({ ...w, row_hash, embed_hash, reembed: prev?.embed_hash !== embed_hash, isNew: !prev });
}

const added = todo.filter((w) => w.isNew).length;
console.log(
  `Doc: ${fetched.length} words. Database: ${existing.size}. New: ${added}. Changed: ${todo.length - added}. Skipped rows: ${skipped.length}.`,
);
if (skipped.length) console.warn("Skipped rows:", skipped.join(", "));

if (todo.length) {
  let extractor;
  const embed = async (w) => {
    extractor ??= await pipeline("feature-extraction", MODEL, { dtype: "q8" });
    const out = await extractor(embedText(w), { pooling: "mean", normalize: true });
    return `[${Array.from(out.data, (x) => x.toFixed(5)).join(",")}]`;
  };

  const cols = [
    "slug", "word", "pronunciation", "meaning", "bangla_meaning", "nuance", "synonyms",
    "difficulty", "categories", "example", "date_added", "row_hash", "embed_hash", "embedding",
  ];
  const fresh = [];
  for (const w of todo) {
    const { reembed, isNew, ...row } = w;
    void isNew;
    if (reembed) {
      row.embedding = await embed(w);
      fresh.push(row);
    } else {
      // Text changed but the embedded text did not: keep the stored vector.
      const { slug, ...rest } = row;
      await sql`update words set ${sql(rest)} where slug = ${slug}`;
    }
  }
  for (let i = 0; i < fresh.length; i += 200) {
    const chunk = fresh.slice(i, i + 200);
    await sql`
      insert into words ${sql(chunk, ...cols)}
      on conflict (slug) do update set
        word = excluded.word, pronunciation = excluded.pronunciation, meaning = excluded.meaning,
        bangla_meaning = excluded.bangla_meaning, nuance = excluded.nuance, synonyms = excluded.synonyms,
        difficulty = excluded.difficulty, categories = excluded.categories, example = excluded.example,
        date_added = excluded.date_added, row_hash = excluded.row_hash, embed_hash = excluded.embed_hash,
        embedding = excluded.embedding`;
  }
}

const [{ count }] = await sql`select count(*)::int as count from words`;
console.log(`Words in database: ${count}`);
await sql.end();

// Tell the live site its cached pages are stale. Optional: skipped when not configured.
const site = process.env.SITE_URL;
const secret = process.env.REVALIDATE_SECRET;
if (todo.length && site && secret) {
  const r = await fetch(`${site.replace(/\/$/, "")}/api/revalidate`, {
    method: "POST",
    headers: { "x-revalidate-secret": secret },
  });
  console.log(`Cache refresh: ${r.status}`);
  if (!r.ok) process.exitCode = 1;
} else if (todo.length) {
  console.log("SITE_URL or REVALIDATE_SECRET not set: skipped cache refresh.");
}
