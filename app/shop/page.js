import Catalog from "@/components/Catalog";
export const metadata = { title: "Shop All Products" };
export default async function Shop({ searchParams }) {
  return <div className="wrap py-8"><h1 className="h-page mb-6">All Products</h1><Catalog params={await searchParams} path="/shop" /></div>;
}
