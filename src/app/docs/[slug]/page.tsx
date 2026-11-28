import { notFound, redirect } from "next/navigation";
import { CATEGORIES } from "@/lib/docs-util";

export default async function DocsCategory({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CATEGORIES.find((x) => x.slug === slug);
  if (!c) notFound();
  redirect(`/docs?cat=${encodeURIComponent(c.name)}`);
}
