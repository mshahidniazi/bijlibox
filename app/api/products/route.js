import { api } from "@/lib/http";
import { listProducts, filterProducts } from "@/lib/shop";

export const GET = api(async (req) => {
  const q = Object.fromEntries(new URL(req.url).searchParams);
  const items = filterProducts(listProducts(), q);
  return { products: q.ids ? items.filter((p) => q.ids.split(",").includes(p.id)) : items.slice(0, Number(q.limit) || 100) };
});
