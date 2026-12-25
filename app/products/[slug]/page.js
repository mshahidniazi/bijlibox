import Link from "next/link";
import { notFound } from "next/navigation";
import Art from "@/components/Art";
import Grid from "@/components/Grid";
import { Tilt } from "@/components/Motion";
import ProductActions, { ReviewForm } from "@/components/ProductActions";
import { readDb } from "@/lib/db";
import { listProducts } from "@/lib/shop";
import { getUser } from "@/lib/auth";
import { money, fmtDate } from "@/lib/config";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = readDb().products.find((x) => x.slug === slug);
  return { title: p?.name, description: p?.description };
}

export default async function Product({ params }) {
  const { slug } = await params;
  const db = readDb();
  const all = listProducts(db);
  const p = all.find((x) => x.slug === slug);
  if (!p) notFound();
  const reviews = db.reviews.filter((r) => r.productId === p.id && r.approved);
  const related = all.filter((x) => x.id !== p.id && x.category === p.category).concat(all.filter((x) => x.category !== p.category && x.flags.includes("bestseller"))).slice(0, 4);
  const specs = [["Brand", p.brand], ["Category", p.categoryName], ["Battery / capacity", p.battery], ["Warranty", p.warranty], ...p.features.map((f, i) => [`Feature ${i + 1}`, f])];
  return (
    <div className="wrap py-8">
      <p className="mb-4 text-xs text-muted"><Link href="/">Home</Link> / <Link href={`/categories/${p.category}`}>{p.categoryName}</Link> / {p.name}</p>
      <div className="grid gap-8 lg:grid-cols-2">
        <Tilt className="card h-fit overflow-hidden bg-linear-to-br from-slate-50 to-blue-50 p-8">
          <Art icon={p.icon} color={p.color} image={p.image} alt={p.name} className="mx-auto aspect-square w-full max-w-md animate-float" />
        </Tilt>
        <div>
          <p className="eyebrow">{p.brand}</p><h1 className="h-page">{p.name}</h1>
          <p className="mt-1 text-sm text-muted">{p.reviewCount ? `★ ${p.rating} from ${p.reviewCount} review(s)` : "No reviews yet"}</p>
          <p className="mt-4 flex flex-wrap items-baseline gap-3"><span className="text-3xl font-bold text-navy">{money(p.price)}</span>{p.discount > 0 && <><s className="text-muted">{money(p.oldPrice)}</s><span className="badge bg-ok text-white">{p.discount}% OFF</span></>}</p>
          <p className="mt-4">{p.description}</p>
          <p className={`mt-3 text-sm font-semibold ${p.stock > 0 ? "text-ok" : "text-red-600"}`}>{p.stock === 0 ? "Out of stock" : p.stock <= 5 ? `Only ${p.stock} left` : "In stock"}</p>
          <ProductActions p={p} />
          <h2 className="mb-2 mt-8 text-xl font-bold">Specifications</h2>
          <dl className="card divide-y divide-line">{specs.map(([k, v]) => <div key={k} className="grid grid-cols-2 gap-3 px-4 py-2 text-sm"><dt className="text-muted">{k}</dt><dd className="font-medium text-navy">{v}</dd></div>)}</dl>
          <Link href={`/compare?a=${p.slug}`} className="btn-outline mt-4">Compare this product</Link>
        </div>
      </div>
      <section className="mt-14"><h2 className="h-section mb-4">Reviews</h2>
        <div className="mb-6 grid gap-3 md:grid-cols-2">{reviews.map((r) => <div key={r.id} className="card p-4"><p className="text-amber-500">{"★".repeat(r.rating)}</p><p className="text-sm">{r.comment}</p><p className="mt-1 text-xs text-muted">{r.name} · {fmtDate(r.createdAt)}</p></div>)}</div>
        <ReviewForm productId={p.id} signedIn={!!(await getUser())} />
      </section>
      <section className="mt-14"><h2 className="h-section mb-4">You may also like</h2><Grid products={related} /></section>
    </div>
  );
}
