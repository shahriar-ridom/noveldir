import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getSitemapChunks } from "@/lib/words";

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Preview deployments must never be indexed.
  const isProd = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true;
  if (!isProd) return { rules: { userAgent: "*", disallow: "/" } };
  const n = await getSitemapChunks();
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: Array.from({ length: n }, (_, i) => `${SITE_URL}/sitemap/${i}.xml`),
  };
}
