import ProductCard from "./ProductCard";
export default function Grid({ products, empty = "No products found." }) {
  if (!products.length) return <p className="card p-10 text-center text-muted">{empty}</p>;
  return <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>;
}
