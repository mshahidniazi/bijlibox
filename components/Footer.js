import Link from "next/link";
import Logo from "./Logo";
import { SITE } from "@/lib/config";

const COLS = {
  Shop: [["/shop", "All Products"], ["/categories", "Categories"], ["/compare", "Compare Products"], ["/wishlist", "Wishlist"], ["/cart", "Cart"]],
  Account: [["/account", "My Account"], ["/account/orders", "My Orders"], ["/track", "Track Order"], ["/login", "Sign In"], ["/register", "Create Account"]],
  Support: [["/about", "About Us"], ["/contact", "Contact Us"], ["/faq", "FAQ"], ["/shipping-policy", "Shipping Policy"], ["/return-policy", "Returns & Refunds"], ["/warranty-policy", "Warranty"], ["/privacy-policy", "Privacy Policy"], ["/terms", "Terms & Conditions"]],
};

export default function Footer() {
  return (
    <footer className="mt-20 bg-navy text-slate-300">
      <div className="wrap grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div><Logo light /><p className="mt-4 text-sm">{SITE.location}<br />{SITE.phone}<br />{SITE.email}</p></div>
        {Object.entries(COLS).map(([title, links]) => (
          <div key={title}><p className="mb-3 font-display font-bold text-white">{title}</p>
            <ul className="space-y-1.5 text-sm">{links.map(([h, l]) => <li key={h}><Link href={h} className="hover:text-cyan">{l}</Link></li>)}</ul></div>
        ))}
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} {SITE.name} · Portfolio project by {SITE.author}</p>
    </footer>
  );
}
