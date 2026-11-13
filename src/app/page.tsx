import type { Metadata } from "next";
import Link from "next/link";
import { Finder } from "@/components/Finder";
import { WordList } from "@/components/Listing";
import { MIN_INDEXABLE_CATEGORY } from "@/lib/site";
import { getCategories, getRecentWords } from "@/lib/words";

export const metadata: Metadata = {
  title: { absolute: "The Novelist's Lexicon: find the right word for your novel" },
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [recent, categories] = await Promise.all([getRecentWords(5), getCategories()]);
  const moods = categories.filter((c) => c.count >= MIN_INDEXABLE_CATEGORY).slice(0, 8);
  return (
    <>
      <h1 className="home-title">Find the word your scene is missing</h1>
      <Finder>
        <section aria-labelledby="moods">
          <h2 className="section-title" id="moods">
            Browse by mood
          </h2>
          <ul className="moods">
            {moods.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`}>{c.name}</Link>{" "}
                <span className="count">{c.count.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="recent">
          <h2 className="section-title" id="recent">
            Newly added
          </h2>
          <WordList words={recent} />
          <p className="intro" style={{ marginTop: "1.25rem" }}>
            <Link href="/words">See every word</Link>
          </p>
        </section>
      </Finder>
    </>
  );
}
