# The Novelist's Lexicon

Describe a feeling, setting, or character and get five words with meanings, nuance, and example sentences. Built for up to about 100,000 words. Next.js (App Router, Cache Components), Postgres with pgvector, no AI API calls at runtime.

## How it works
- **Source:** a Google Doc published to the web. A daily GitHub Action (`.github/workflows/sync-words.yml`) runs `scripts/sync.mjs`: it parses the doc's vocabulary tables, embeds only new or changed words with MiniLM, and upserts them into Postgres. It never deletes words, and it aborts if the doc yields under half the words already stored.
- **Cache refresh:** after adding words the job calls `POST /api/revalidate`, which marks the cached pages stale. No redeploy is needed.
- **Search:** the browser embeds the query with the same small model (about 25 MB, cached). `/api/search` sends the 384 numbers to Postgres, which finds the nearest words through an HNSW index and boosts keyword hits. Keyword results appear first while the model loads.
- **Pages:** the 300 newest word pages are prerendered at build. Every other word page renders on first visit and is then cached, so build time does not grow with the bank. Sitemaps split into files of 40,000 URLs. Browse and category lists are paginated 100 per page.

## Measured at 100,000 words (local, synthetic data)
Database 278 MB (vectors stored as half precision), vector index build 7 s, `next build` 7 s, semantic search about 40 ms, uncached word page about 240 ms then about 20 ms, 3 sitemap files.

## Local setup
```bash
npm install
npm run db:up      # Postgres + pgvector in Docker
npm run db:init    # create tables and indexes (safe to repeat)
npm run sync       # load words from the Google Doc
npm run dev
```
`.env.local` holds local values. See `.env.example`.

## Deploy
1. Create a Postgres database with pgvector (Neon through the Vercel Marketplace works). Use the pooled connection string.
2. In Vercel, set `DATABASE_URL`, `REVALIDATE_SECRET` (any long random string) and `NEXT_PUBLIC_SITE_URL` (your production URL).
3. In GitHub, add secrets `DATABASE_URL` and `REVALIDATE_SECRET` (same values), and a variable `SITE_URL`. Required: variable `WORDS_DOC_URL` (published Google Doc URL; also set it in `.env.local`).
4. Run the "Sync words from Google Doc" workflow once by hand to load the words.
5. In the Google Doc: File, Share, Publish to web, and tick "Automatically republish when changes are made".

## Known limits
- The first request to an unknown URL returns status 200 with `noindex`; later requests return 404. A true first-request 404 would need a database check on every request.
- Past about 100,000 words, review the search keyword step and consider a larger database plan.
