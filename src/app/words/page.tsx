import type { Metadata } from "next";
import Link from "next/link";
import { WordList } from "@/components/Listing";
import { getLetters, getRecentWords, getWordCount } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  const n = await getWordCount();
  return {
    title: "All words, A to Z",
    description: `Browse all ${n.toLocaleString("en-US")} words in the lexicon by letter, each with a meaning, nuance, and an example sentence for fiction writers.`,
    alternates: { canonical: "/words" },
  };
}

export default async function AllWords() {
  const [letters, recent, total] = await Promise.all([getLetters(), getRecentWords(20), getWordCount()]);
  return (
    <>
      <h1 className="page-title">All words</h1>
      <p className="intro">
        {total.toLocaleString("en-US")} words for fiction writers. Or{" "}
        <Link href="/">describe what you need</Link> and let the search choose five.
      </p>
      <ul className="letters" aria-label="Browse by letter">
        {letters.map((l) => (
          <li key={l.slug}>
            <Link href={`/browse/${l.slug}`} aria-label={`${l.letter}, ${l.count} words`}>
              {l.letter}
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="section-title">Newly added</h2>
      <WordList words={recent} />
    </>
  );
}
