import { notFound } from "next/navigation";
import Catalog from "@/components/Catalog";
import Art from "@/components/Art";
import { readDb } from "@/lib/db";

export default async function Category({ params, searchParams }) {
  const { slug } = await params;
  const c = readDb().categories.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <div className="wrap py-8">
      <div className="hero-bg mb-8 flex items-center justify-between gap-4 rounded-3xl p-8">
        <div><h1 className="h-page text-white">{c.name}</h1><p className="mt-2 text-slate-200">{c.description}</p></div>
        <Art icon={c.icon} color="#3b82f6" className="size-28 shrink-0 animate-float sm:size-40" />
      </div>
      <Catalog params={await searchParams} path={`/categories/${slug}`} category={slug} />
    </div>
  );
}
