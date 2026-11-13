import { Suspense } from "react";
import { LetterView, letterMetadata } from "@/components/Views";
import { getLetters } from "@/lib/words";

export async function generateStaticParams() {
  return (await getLetters()).map((l) => ({ letter: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/browse/[letter]">) {
  return letterMetadata(params);
}

export default function Page(props: PageProps<"/browse/[letter]">) {
  return (
    <Suspense fallback={<p className="status">Loading…</p>}>
      <LetterView params={props.params} />
    </Suspense>
  );
}
