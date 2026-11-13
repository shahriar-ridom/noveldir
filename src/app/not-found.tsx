import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1 className="page-title">That page is not in the lexicon</h1>
      <p className="intro">
        Try the <Link href="/">search</Link> or browse <Link href="/words">all words</Link>.
      </p>
    </>
  );
}
