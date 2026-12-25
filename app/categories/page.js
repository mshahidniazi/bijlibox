import Link from "next/link";
import Art from "@/components/Art";
import { readDb } from "@/lib/db";
export const metadata = { title: "Categories" };
export default function Categories() {
  const db = readDb();
  return (
    <div className="wrap py-8"><h1 className="h-page mb-6">Categories</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{db.categories.map((c) => (
        <Link key={c.slug} href={`/categories/${c.slug}`} className="card group p-5 text-center transition hover:-translate-y-1 hover:shadow-xl">
          <Art icon={c.icon} className="mx-auto size-32 transition group-hover:scale-110" />
          <h2 className="mt-2 text-lg font-bold">{c.name}</h2><p className="text-sm text-muted">{c.description}</p>
          <p className="mt-2 text-xs font-semibold text-brand">{db.products.filter((p) => p.active && p.category === c.slug).length} products</p>
        </Link>
      ))}</div>
    </div>
  );
}
