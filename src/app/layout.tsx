import type { Metadata, Viewport } from "next";
import { Newsreader, UnifrakturCook } from "next/font/google";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getWordCount } from "@/lib/words";
import "./globals.css";

const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-serif",
});

const blackletter = UnifrakturCook({
  weight: "700",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-black",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: find the right word for your novel`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Describe a feeling, a setting, or a character and get five precise words with meanings, nuance, and example sentences, chosen for writing novels.",
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#EFE4C8",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const count = await getWordCount();
  return (
    <html lang="en" className={`${serif.variable} ${blackletter.variable}`}>
      <body>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_URL,
            potentialAction: {
              "@type": "SearchAction",
              target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/?q={search_term_string}` },
              "query-input": "required name=search_term_string",
            },
          }}
        />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="masthead">
          <Link href="/" className="masthead-title">
            {SITE_NAME}
          </Link>
          <nav aria-label="Primary">
            <Link href="/">Search</Link>
            <Link href="/words">All words</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <p>{count.toLocaleString("en-US")} words for fiction writers, with more added every day.</p>
        </footer>
      </body>
    </html>
  );
}
