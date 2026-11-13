import Link from "next/link";
import { shortText, type Word } from "@/lib/site";

export function WordList({ words }: { words: Word[] }) {
  return (
    <ul className="plain-list">
      {words.map((w) => (
        <li key={w.slug}>
          <Link className="term" href={`/words/${w.slug}`}>
            {w.word}
          </Link>
          <span className="gloss">{shortText(w.meaning, 120)}</span>
        </li>
      ))}
    </ul>
  );
}

export const pagePath = (base: string, page: number) => (page <= 1 ? base : `${base}/page/${page}`);

export function Pager({ base, page, pages }: { base: string; page: number; pages: number }) {
  if (pages <= 1) return null;
  return (
    <nav className="pager" aria-label="Pages">
      {page > 1 ? (
        <Link href={pagePath(base, page - 1)} rel="prev">
          Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="pager-count">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link href={pagePath(base, page + 1)} rel="next">
          Next
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
