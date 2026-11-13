import Link from "next/link";
import { slugify, type Word } from "@/lib/site";

function highlight(example: string, word: string) {
  const stem = word.length > 4 ? word.slice(0, Math.max(4, word.length - 2)) : word;
  const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = example.split(new RegExp(`(\\b${escaped}\\w*)`, "i"));
  return parts.map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part));
}

function Extras({ w }: { w: Word }) {
  return (
    <div className="entry-extras">
      {w.nuance ? (
        <p>
          <span className="entry-label">When to reach for it.</span> {w.nuance}
        </p>
      ) : null}
      {w.synonyms.length ? (
        <p>
          <span className="entry-label">Also.</span> {w.synonyms.join(", ")}
        </p>
      ) : null}
      {w.banglaMeaning ? (
        <p lang="bn" className="entry-bangla">
          {w.banglaMeaning}
        </p>
      ) : null}
      {w.categories.length ? (
        <p className="entry-tags">
          {w.categories.map((c, i) => (
            <span key={c}>
              {i > 0 ? ", " : ""}
              <Link href={`/category/${slugify(c)}`}>{c}</Link>
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}

/**
 * compact: show word, meaning and example; the rest sits behind "More".
 * Full (word pages): everything visible so the page carries all its content.
 */
export function WordEntry({
  word: w,
  headingLevel = 2,
  compact = true,
}: {
  word: Word;
  headingLevel?: 1 | 2 | 3;
  compact?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article className="entry">
      <Heading className="entry-word">
        <Link href={`/words/${w.slug}`}>{w.word}</Link>
      </Heading>
      {w.pronunciation ? <p className="entry-meta">{w.pronunciation}</p> : null}
      <p className="entry-meaning">{w.meaning}</p>
      <blockquote className="entry-example">
        <p>“{highlight(w.example, w.word)}”</p>
      </blockquote>
      {compact ? (
        <details className="entry-more">
          <summary>More about {w.word}</summary>
          <Extras w={w} />
        </details>
      ) : (
        <Extras w={w} />
      )}
    </article>
  );
}
