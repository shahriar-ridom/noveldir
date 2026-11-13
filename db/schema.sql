-- Idempotent. Run with: npm run db:init
create extension if not exists vector;

create table if not exists words (
  slug           text primary key,
  word           text   not null,
  -- A to Z bucket for browse pages; anything else goes under '#'
  initial        text   generated always as (
                   case when upper(left(word, 1)) ~ '^[A-Z]$' then upper(left(word, 1)) else '#' end
                 ) stored,
  pronunciation  text   not null default '',
  meaning        text   not null,
  bangla_meaning text   not null default '',
  nuance         text   not null default '',
  synonyms       text[] not null default '{}',
  difficulty     text   not null default '',
  categories     text[] not null default '{}',
  example        text   not null,
  date_added     date,
  added_seq      bigint generated always as identity,
  row_hash       text   not null,
  embed_hash     text   not null,
  -- Half precision: 768 bytes per word instead of 1.5 KB. 100k words ~ 77 MB.
  embedding      halfvec(384) not null,
  fts            tsvector generated always as (
                   to_tsvector('english', word || ' ' || meaning || ' ' || nuance || ' ' || example)
                 ) stored
);

create index if not exists words_embedding_hnsw on words using hnsw (embedding halfvec_cosine_ops);
create index if not exists words_fts on words using gin (fts);
create index if not exists words_categories on words using gin (categories);
create index if not exists words_browse on words (initial, word, slug);
create index if not exists words_recent on words (date_added desc nulls last, added_seq);
