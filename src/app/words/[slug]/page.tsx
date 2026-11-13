import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { WordList } from "@/components/Listing";
import { WordEntry } from "@/components/WordEntry";
import { SITE_NAME, SITE_URL, shortText } from "@/lib/site";
import { getRelatedWords, getStaticSlugs, getWord } from "@/lib/words";

/** Newest words are prerendered at build. The rest render on first visit, then stay cached. */
const PRERENDER = 300;

export async function generateStaticParams() {
  return (await getStaticSlugs(PRERENDER)).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/words/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const w = await getWord(slug);
  if (!w) return {};
  const title = `${w.word}: meaning and how to use it in fiction`;
  const description = shortText(`${w.meaning} Example: “${w.example}”`, 158);
  return {
    title,
    description,
    alternates: { canonical: `/words/${w.slug}` },
    openGraph: { type: "article", title, description, url: `/words/${w.slug}` },
  };
}

export default function WordPage(props: PageProps<"/words/[slug]">) {
  return (
    <Suspense fallback={<p className="status">Loading…</p>}>
      <WordContent params={props.params} />
    </Suspense>
  );
}

async function WordContent({ params }: { params: PageProps<"/words/[slug]">["params"] }) {
  const { slug } = await params;
  const w = await getWord(slug);
  if (!w) notFound();
  const related = await getRelatedWords(w.slug, w.categories);

  return (
    <div className="detail">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "DefinedTerm",
              "@id": `${SITE_URL}/words/${w.slug}#term`,
              name: w.word,
              description: w.meaning,
              url: `${SITE_URL}/words/${w.slug}`,
              inDefinedTermSet: { "@type": "DefinedTermSet", name: SITE_NAME, url: SITE_URL },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
                { "@type": "ListItem", position: 2, name: "All words", item: `${SITE_URL}/words` },
                { "@type": "ListItem", position: 3, name: w.word, item: `${SITE_URL}/words/${w.slug}` },
              ],
            },
          ],
        }}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/words">All words</Link> / <span>{w.word}</span>
      </nav>
      <WordEntry word={w} headingLevel={1} compact={false} />
      {related.length ? (
        <section aria-labelledby="related">
          <h2 className="section-title" id="related">
            Words that sit nearby
          </h2>
          <WordList words={related} />
        </section>
      ) : null}
    </div>
  );
}
