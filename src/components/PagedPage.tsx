import type { ReactNode } from "react";
import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { Pager, WordList } from "./Listing";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import type { Page } from "@/lib/words";

/** Shared body for letter and category listings. */
export function PagedPage({
  title,
  intro,
  base,
  data,
  crumb,
}: {
  title: string;
  intro: ReactNode;
  base: string;
  data: Page;
  crumb: string;
}) {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          url: `${SITE_URL}${base}`,
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
        }}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/words">All words</Link> / <span>{crumb}</span>
      </nav>
      <h1 className="page-title">{title}</h1>
      <p className="intro">{intro}</p>
      <WordList words={data.words} />
      <Pager base={base} page={data.page} pages={data.pages} />
    </>
  );
}
