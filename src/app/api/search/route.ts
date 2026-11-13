import { NextResponse, type NextRequest } from "next/server";
import { searchKeywords, searchSemantic } from "@/lib/search-server";

const DIM = 384;

// Best-effort per-instance limiter. Real protection belongs at the edge (Vercel Firewall).
const hits = new Map<string, { n: number; reset: number }>();
function limited(ip: string) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || h.reset < now) {
    if (hits.size > 5000) hits.clear();
    hits.set(ip, { n: 1, reset: now + 60_000 });
    return false;
  }
  return ++h.n > 60;
}

const bad = (status: number, error: string) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return bad(429, "Too many searches. Try again in a minute.");

  if (Number(req.headers.get("content-length") ?? 0) > 16_384) return bad(413, "Request too large.");

  let body: { q?: unknown; embedding?: unknown };
  try {
    body = await req.json();
  } catch {
    return bad(400, "Invalid JSON.");
  }

  const q = typeof body.q === "string" ? body.q.trim().slice(0, 200) : "";
  if (q.length < 3) return bad(400, "Query must be at least 3 characters.");

  const emb = body.embedding;
  if (emb !== undefined) {
    const ok =
      Array.isArray(emb) &&
      emb.length === DIM &&
      emb.every((x) => typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= 1.5);
    if (!ok) return bad(400, "Invalid embedding.");
  }

  try {
    const results = emb
      ? await searchSemantic(q, emb as number[])
      : await searchKeywords(q);
    return NextResponse.json({ results }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("search failed", e);
    return bad(500, "Search is unavailable right now.");
  }
}
