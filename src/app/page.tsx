import type { Metadata } from "next";
import Link from "next/link";
import { Still } from "@/components/Art";
import { Finder } from "@/components/Finder";
import { MIN_INDEXABLE_CATEGORY } from "@/lib/site";
import { getCategories, getRecentWords } from "@/lib/words";

export const metadata: Metadata = {
  title: { absolute: "The Novelist's Lexicon: find the right word for your novel" },
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [recent, categories] = await Promise.all([getRecentWords(1), getCategories()]);
  const today = recent[0];
  const moods = categories.filter((c) => c.count >= MIN_INDEXABLE_CATEGORY).slice(0, 8);
  return (
    <div className="home">
      <Finder
        intro={
          <>
            <p className="eyebrow">Write better. Express deeper.</p>
            <h1 className="hero-title">
              Vocabulary <em>for</em> Writers
            </h1>
            <p className="hero-tagline">Describe a feeling, a setting, a character. Find the word.</p>
          </>
        }
        art={<Still />}
        links={
          <p className="quick-links">
            <Link href="/words">All words</Link>
            <Link href="/browse/a">A to Z</Link>
            <Link href="#categories">Word categories</Link>
          </p>
        }
      >
        <div className="trio">
          {today ? (
            <section className="col" aria-labelledby="wotd">
              <h2 className="col-title" id="wotd">
                Word of the Day
              </h2>
              <p className="wotd-word">
                <Link href={`/words/${today.slug}`}>{today.word}</Link>
              </p>
              {today.pronunciation ? <p className="wotd-pron">{today.pronunciation}</p> : null}
              {today.difficulty ? <p className="wotd-kind">{today.difficulty}</p> : null}
              <p className="wotd-meaning">{today.meaning}</p>
              <p className="col-link">
                <Link href={`/words/${today.slug}`}>See more examples →</Link>
              </p>
            </section>
          ) : null}

          <section className="col" id="categories" aria-labelledby="cats">
            <h2 className="col-title" id="cats">
              Explore Categories
            </h2>
            <ul className="cat-grid">
              {moods.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
            </ul>
            <p className="col-link">
              <Link href="/words">Browse all words →</Link>
            </p>
          </section>

          <figure className="quote-card">
            <span className="quote-mark" aria-hidden="true">
              “
            </span>
            <blockquote>
              <p>
                The difference between the almost right word and the right word is really a large matter.
              </p>
            </blockquote>
            <figcaption>Mark Twain</figcaption>
          </figure>
        </div>
      </Finder>
    </div>
  );
}
