import { Suspense } from "react";
import { CategoryView, categoryMetadata } from "@/components/Views";

export async function generateMetadata({ params }: PageProps<"/category/[slug]/page/[n]">) {
  return categoryMetadata(params);
}

export default function Page(props: PageProps<"/category/[slug]/page/[n]">) {
  return (
    <Suspense fallback={<p className="status">Loading…</p>}>
      <CategoryView params={props.params} />
    </Suspense>
  );
}
