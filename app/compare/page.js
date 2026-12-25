import Link from "next/link";
import Art from "@/components/Art";
import { listProducts } from "@/lib/shop";
import { money } from "@/lib/config";
export const metadata = { title: "Compare Products" };

export default async function Compare({ searchParams }) {
  const q = await searchParams;
  const all = listProducts();
  const a = all.find((p) => p.slug === q.a);
  const b = all.find((p) => p.slug === q.b);
  const picked = [a, b].filter(Boolean);
  const rows = [["Price", (p) => money(p.price)], ["Discount", (p) => `${p.discount}%`], ["Brand", (p) => p.brand], ["Category", (p) => p.categoryName], ["Battery / capacity", (p) => p.battery], ["Warranty", (p) => p.warranty], ["Features", (p) => p.features.join(", ")], ["Availability", (p) => (p.stock > 0 ? "In stock" : "Out of stock")]];
  return (
    <div className="wrap py-8"><h1 className="h-page mb-6">Compare Products</h1>
      <form key={`${q.a}${q.b}`} className="card grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto]">
        {["a", "b"].map((n) => <select key={n} name={n} defaultValue={q[n] || ""} required className="input" aria-label={`Product ${n.toUpperCase()}`}><option value="">Choose a product</option>{all.map((p) => <option key={p.id} value={p.slug}>{p.name}</option>)}</select>)}
        <button className="btn-primary">Compare</button>
      </form>
      {picked.length > 0 && <div className="card mt-6 overflow-x-auto"><table className="w-full text-sm">
        <thead><tr><th />{picked.map((p, i) => <th key={i} className="p-4"><Art icon={p.icon} color={p.color} image={p.image} alt={p.name} className="mx-auto size-28" /><Link href={`/products/${p.slug}`} className="text-brand">{p.name}</Link></th>)}</tr></thead>
        <tbody>{rows.map(([label, f]) => <tr key={label} className="border-t border-line"><th className="p-3 text-left font-medium text-muted">{label}</th>{picked.map((p, i) => <td key={i} className="p-3 text-center">{f(p)}</td>)}</tr>)}</tbody>
      </table></div>}
    </div>
  );
}
