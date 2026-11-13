// Client-safe helpers and types. No database access here.

export type Word = {
  slug: string;
  word: string;
  pronunciation: string;
  meaning: string;
  banglaMeaning: string;
  nuance: string;
  synonyms: string[];
  difficulty: string;
  categories: string[];
  example: string;
  dateAdded: string | null;
};

export const SITE_NAME = "The Novelist's Lexicon";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const shortText = (s: string, max: number) =>
  s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;

export const PAGE_SIZE = 100;
/** A category needs this many words before search engines are invited to index its page. */
export const MIN_INDEXABLE_CATEGORY = 5;
