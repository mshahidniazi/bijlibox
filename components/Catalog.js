import Link from "next/link";
import Grid from "./Grid";
import { readDb } from "@/lib/db";
import { listProducts, filterProducts } from "@/lib/shop";

// Filters are a plain GET form: shareable URLs, and they work even before JavaScript loads.
export default function Catalog({ params, path, category }) {
  const db = readDb();
  const all = listProducts(db);
  const scoped = category ? all.filter((p) => p.category === category) : all;
  const results = filterProducts(scoped, { ...params, category: category || params.category });
  const brands = [...new Set(scoped.map((p) => p.brand))].sort();
  const field = (name, label, options) => (
    <label key={name}><span className="label">{label}</span>
      <select name={name} defaultValue={params[name] || ""} className="input">{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
  );
  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_1fr]">
      <details className="card h-fit p-4 lg:[&>summary]:hidden" open>
        <summary className="cursor-pointer font-semibold">Filters</summary>
        <form key={JSON.stringify(params)} action={path} className="mt-3 grid gap-3 lg:mt-0">
          <label><span className="label">Search</span><input name="q" defaultValue={params.q || ""} className="input" /></label>
          {!category && field("category", "Category", [["", "All"], ...db.categories.map((c) => [c.slug, c.name])])}
          {field("brand", "Brand", [["", "All"], ...brands.map((b) => [b, b])])}
          <div className="grid grid-cols-2 gap-2">
            <label><span className="label">Min Rs.</span><input name="min" type="number" min="0" defaultValue={params.min || ""} className="input" /></label>
            <label><span className="label">Max Rs.</span><input name="max" type="number" min="0" defaultValue={params.max || ""} className="input" /></label>
          </div>
          {field("stock", "Availability", [["", "All"], ["1", "In stock only"]])}
          {field("sort", "Sort by", [["", "Recommended"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["discount", "Biggest discount"], ["rating", "Top rated"], ["name", "Name"]])}
          <button className="btn-primary">Apply</button>
          <Link href={path} className="btn-outline">Clear</Link>
        </form>
      </details>
      <div><p className="mb-3 text-sm text-muted">{results.length} product{results.length === 1 ? "" : "s"}</p>
        <div className="[&>div]:lg:grid-cols-3"><Grid products={results} empty="No products match these filters." /></div></div>
    </div>
  );
}
