import { Suspense } from "react";
import { LetterView, letterMetadata } from "@/components/Views";

export async function generateMetadata({ params }: PageProps<"/browse/[letter]/page/[n]">) {
  return letterMetadata(params);
}

export default function Page(props: PageProps<"/browse/[letter]/page/[n]">) {
  return (
    <Suspense fallback={<p className="status">Loading…</p>}>
      <LetterView params={props.params} />
    </Suspense>
  );
}
