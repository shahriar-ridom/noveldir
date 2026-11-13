import { Suspense } from "react";
import { CategoryView, categoryMetadata } from "@/components/Views";
import { getCategories } from "@/lib/words";

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">) {
  return categoryMetadata(params);
}

export default function Page(props: PageProps<"/category/[slug]">) {
  return (
    <Suspense fallback={<p className="status">Loading…</p>}>
      <CategoryView params={props.params} />
    </Suspense>
  );
}
