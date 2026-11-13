import type { Word } from "./site";

const MODEL = "Xenova/all-MiniLM-L6-v2";

type Extractor = (
  text: string,
  opts: { pooling: "mean"; normalize: boolean },
) => Promise<{ data: Float32Array }>;

export type Result = { word: Word; score: number };

let modelPromise: Promise<Extractor> | null = null;

/** Downloads the small embedding model once (the browser caches it afterwards). */
export function loadModel(): Promise<Extractor> {
  modelPromise ??= import("@huggingface/transformers")
    .then(
      (m) =>
        m.pipeline("feature-extraction", MODEL, { dtype: "q8" }) as unknown as Promise<Extractor>,
    )
    .catch((e) => {
      modelPromise = null;
      throw e;
    });
  return modelPromise;
}

async function post(body: { q: string; embedding?: number[] }): Promise<Result[]> {
  const res = await fetch("/api/search", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return ((await res.json()) as { results: Result[] }).results;
}

/** Instant keyword matches from the server. */
export const searchLexical = (q: string) => post({ q });

/** Meaning-based matches: embed the query here, let the database find the nearest words. */
export async function searchSemantic(q: string): Promise<Result[]> {
  const extractor = await loadModel();
  const out = await extractor(q, { pooling: "mean", normalize: true });
  return post({ q, embedding: Array.from(out.data, (x) => Math.round(x * 1e5) / 1e5) });
}
