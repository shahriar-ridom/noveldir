import type { MetadataRoute } from "next";
import { MIN_INDEXABLE_CATEGORY, SITE_URL } from "@/lib/site";
import {
  getCategories,
  getLastUpdated,
  getLetters,
  getSitemapChunks,
  getSitemapSlugs,
} from "@/lib/words";

/** One file per 40,000 words (Google allows 50,000). URLs: /sitemap/0.xml, /sitemap/1.xml, ... */
export async function generateSitemaps() {
  const n = await getSitemapChunks();
  return Array.from({ length: n }, (_, id) => ({ id }));
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  const words = (await getSitemapSlugs(id)).map((w) => ({
    url: `${SITE_URL}/words/${w.slug}`,
    lastModified: w.dateAdded ? new Date(w.dateAdded) : undefined,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  if (id !== 0) return words;

  const [last, letters, categories] = await Promise.all([getLastUpdated(), getLetters(), getCategories()]);
  const lastModified = last ? new Date(last) : undefined;
  return [
    { url: SITE_URL, lastModified, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/words`, lastModified, changeFrequency: "daily", priority: 0.8 },
    ...letters.map((l) => ({ url: `${SITE_URL}/browse/${l.slug}`, lastModified, priority: 0.5 })),
    ...categories
      .filter((c) => c.count >= MIN_INDEXABLE_CATEGORY)
      .map((c) => ({ url: `${SITE_URL}/category/${c.slug}`, lastModified, priority: 0.6 })),
    ...words,
  ];
}
