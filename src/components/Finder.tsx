"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadModel, searchLexical, searchSemantic, type Result } from "@/lib/search";
import { SearchIcon } from "./Art";
import { WordEntry } from "./WordEntry";

const IDEAS = [
  "carries a quiet, private grief",
  "describes a room no one has entered in years",
  "makes a threat sound polite",
  "feels like the last light before a storm",
  "shows a character refusing to speak",
];

type Status = "idle" | "searching" | "loading-model" | "done" | "empty" | "error";

export function Finder({
  intro,
  art,
  links,
  children,
}: {
  /** Eyebrow, title and tagline shown above the search box. */
  intro?: React.ReactNode;
  /** Decorative picture beside the hero text. */
  art?: React.ReactNode;
  /** Quick links under the search box. */
  links?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [idea, setIdea] = useState(0);
  const [focused, setFocused] = useState(false);
  const runId = useRef(0);

  const warm = useCallback(() => {
    loadModel().catch(() => {});
  }, []);

  const run = useCallback(async (q: string) => {
    const text = q.trim();
    const id = ++runId.current;
    if (text.length < 3) {
      setResults([]);
      setStatus("idle");
      return;
    }
    try {
      setStatus("searching");
      // Keyword matches show instantly; meaning-based matches replace them.
      const quick = await searchLexical(text).catch(() => []);
      if (id !== runId.current) return;
      if (quick.length) setResults(quick);
      setStatus("loading-model");
      const best = await searchSemantic(text);
      if (id !== runId.current) return;
      setResults(best);
      setStatus(best.length ? "done" : "empty");
    } catch {
      if (id !== runId.current) return;
      setStatus("error");
    }
  }, []);

  // Deep links: /?q=...
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      // Reading the URL is only possible after hydration, so state is set here once.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuery(q);
      void run(q);
    }
  }, [run]);

  // Live search while typing, debounced.
  useEffect(() => {
    if (!query.trim()) return;
    const t = setTimeout(() => void run(query), 400);
    return () => clearTimeout(t);
  }, [query, run]);

  // The placeholder rotates only while the field is empty and unfocused.
  useEffect(() => {
    if (query || focused) return;
    const t = setInterval(() => setIdea((i) => (i + 1) % IDEAS.length), 4500);
    return () => clearInterval(t);
  }, [query, focused]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = query.trim();
    const url = new URL(window.location.href);
    if (text) url.searchParams.set("q", text);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
    void run(query);
  }

  const busy = status === "searching" || status === "loading-model";
  const showResults = results.length > 0 && query.trim().length >= 3;

  let message = "";
  if (status === "loading-model" && !showResults)
    message = "Loading the search model. The first search downloads about 25 MB, then it is cached.";
  else if (status === "loading-model") message = "Refining by meaning…";
  else if (status === "done") message = `${results.length} words for “${query.trim()}”`;
  else if (status === "empty") message = "No close match in the word bank yet. Try different wording.";
  else if (status === "error")
    message = showResults
      ? "Meaning search could not load. Showing keyword matches only."
      : "Search could not load. Check your connection and try again.";

  return (
    <>
      <section className="hero" aria-label="Search">
        <div className="hero-copy">
          {intro}
          <form className="finder" onSubmit={submit} role="search" aria-label="Find a word">
            <label className="sr-only" htmlFor="q">
              Describe the word you are looking for
            </label>
            <div className="finder-row">
              <span className="finder-icon">
                <SearchIcon />
              </span>
              <input
                id="q"
                className="finder-input"
                type="text"
                name="q"
                value={query}
                placeholder={`A word that ${IDEAS[idea]}`}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                maxLength={200}
                onChange={(e) => {
                  const value = e.target.value;
                  setQuery(value);
                  if (!value.trim()) {
                    runId.current++;
                    setResults([]);
                    setStatus("idle");
                  }
                }}
                onFocus={() => {
                  setFocused(true);
                  warm();
                }}
                onBlur={() => setFocused(false)}
              />
              <button className="finder-button" type="submit" disabled={busy}>
                Search
              </button>
            </div>
          </form>
          {links}
        </div>
        {art}
      </section>

      <div className="status" role="status" aria-live="polite">
        {message}
      </div>

      {showResults ? (
        <ol className="results" aria-label="Suggested words">
          {results.map(({ word }) => (
            <li key={word.slug}>
              <WordEntry word={word} />
            </li>
          ))}
        </ol>
      ) : (
        children
      )}
    </>
  );
}
