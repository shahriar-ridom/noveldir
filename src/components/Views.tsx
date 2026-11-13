import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PagedPage } from "./PagedPage";
import { pagePath } from "./Listing";
import { parsePage } from "@/lib/paging";
import { MIN_INDEXABLE_CATEGORY } from "@/lib/site";
import { getCategories, getCategoryPage, getLetterPage, getLetters } from "@/lib/words";

type P = Promise<{ letter?: string; slug?: string; n?: string }>;

async function resolveLetter(params: P) {
  const { letter, n } = await params;
  const page = parsePage(n);
  const info = (await getLetters()).find((l) => l.slug === letter);
  if (!letter || !page || !info) return null;
  return { info, page, base: `/browse/${info.slug}` };
}

export async function letterMetadata(params: P): Promise<Metadata> {
  const r = await resolveLetter(params);
  if (!r) return {};
  const suffix = r.page > 1 ? `, page ${r.page}` : "";
  return {
    title: `Words starting with ${r.info.letter}${suffix}`,
    description: `${r.info.count.toLocaleString("en-US")} words beginning with ${r.info.letter} for fiction writers, each with a meaning and an example sentence.`,
    alternates: { canonical: pagePath(r.base, r.page) },
  };
}

export async function LetterView({ params }: { params: P }) {
  const r = await resolveLetter(params);
  if (!r) notFound();
  const data = await getLetterPage(r.info.slug, r.page);
  if (r.page > data.pages) notFound();
  return (
    <PagedPage
      title={`Words starting with ${r.info.letter}`}
      intro={`${r.info.count.toLocaleString("en-US")} words.`}
      base={r.base}
      data={data}
      crumb={r.info.letter}
    />
  );
}

async function resolveCategory(params: P) {
  const { slug, n } = await params;
  const page = parsePage(n);
  const cat = (await getCategories()).find((c) => c.slug === slug);
  if (!page || !cat) return null;
  return { cat, page, base: `/category/${cat.slug}` };
}

export async function categoryMetadata(params: P): Promise<Metadata> {
  const r = await resolveCategory(params);
  if (!r) return {};
  const suffix = r.page > 1 ? `, page ${r.page}` : "";
  return {
    title: `${r.cat.name} words for novelists${suffix}`,
    description: `${r.cat.count.toLocaleString("en-US")} ${r.cat.name.toLowerCase()} words for fiction writers, each with a meaning, nuance, and an example sentence.`,
    alternates: { canonical: pagePath(r.base, r.page) },
    // Tiny categories are thin content: keep them out of search results.
    robots: r.cat.count < MIN_INDEXABLE_CATEGORY ? { index: false, follow: true } : undefined,
  };
}

export async function CategoryView({ params }: { params: P }) {
  const r = await resolveCategory(params);
  if (!r) notFound();
  const data = await getCategoryPage(r.cat.name, r.page);
  if (r.page > data.pages) notFound();
  return (
    <PagedPage
      title={`${r.cat.name} words for novelists`}
      intro={`${r.cat.count.toLocaleString("en-US")} words.`}
      base={r.base}
      data={data}
      crumb={r.cat.name}
    />
  );
}
