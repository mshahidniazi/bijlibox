import Catalog from "@/components/Catalog";
export const metadata = { title: "Search" };
export default async function Search({ searchParams }) {
  const params = await searchParams;
  return <div className="wrap py-8"><h1 className="h-page mb-6">{params.q ? `Results for “${params.q}”` : "Search"}</h1><Catalog params={params} path="/search" /></div>;
}
