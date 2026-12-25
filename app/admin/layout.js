import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import Logout from "@/components/Logout";

export const metadata = { title: "Admin", robots: { index: false } };
const NAV = [["", "Dashboard"], ["products", "Products"], ["categories", "Categories"], ["inventory", "Inventory"], ["orders", "Orders"], ["customers", "Customers"], ["payments", "Payments"], ["coupons", "Coupons"], ["reviews", "Reviews"], ["banners", "Banners"], ["chatbot", "AI Chatbot"], ["reports", "Reports"]];

export default async function AdminLayout({ children }) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/account");
  return (
    <div className="mx-auto grid max-w-[90rem] gap-5 px-4 py-6 lg:grid-cols-[12rem_minmax(0,1fr)]">
      <aside className="flex h-fit flex-wrap gap-1 rounded-2xl bg-navy p-3 lg:sticky lg:top-28 lg:flex-col">
        {NAV.map(([s, l]) => <Link key={s} href={`/admin${s && "/" + s}`} className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-white/10">{l}</Link>)}
        <Logout />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
