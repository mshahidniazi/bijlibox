import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import Logout from "@/components/Logout";

export default async function AccountLayout({ children }) {
  const user = await getUser();
  if (!user) redirect("/login?next=/account");
  return (
    <div className="wrap py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-2">
        <Link href="/account" className="btn-outline btn-sm">Profile</Link><Link href="/account/orders" className="btn-outline btn-sm">My Orders</Link>
        <Link href="/wishlist" className="btn-outline btn-sm">Wishlist</Link>{user.role === "admin" && <Link href="/admin" className="btn-primary btn-sm">Admin Dashboard</Link>}
        <Logout />
      </nav>
      {children}
    </div>
  );
}
