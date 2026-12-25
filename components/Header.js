"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import Logo from "./Logo";
import Icon from "./Icon";
import { useStore } from "./Providers";
import { money, SITE } from "@/lib/config";

const NAV = [["/", "Home"], ["/shop", "Shop All"], ["/categories/wireless-earbuds", "Earbuds"], ["/categories/headphones", "Headphones"], ["/categories/bluetooth-speakers", "Speakers"], ["/categories/accessories", "Accessories"], ["/categories", "Categories"]];

function Search() {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState([]);
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (q.trim().length < 2) return setHits([]);
    const ctl = new AbortController();
    const t = setTimeout(() => fetch(`/api/products?limit=5&q=${encodeURIComponent(q)}`, { signal: ctl.signal }).then((r) => r.json()).then((d) => setHits(d.products || [])).catch(() => {}), 200);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q]);
  return (
    <form role="search" className="relative w-full" onSubmit={(e) => { e.preventDefault(); setOpen(false); router.push(`/search?q=${encodeURIComponent(q.trim())}`); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <Icon name="search" className="pointer-events-none absolute left-3 top-2.5 size-4.5 text-muted" />
      <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} placeholder="Search products..." aria-label="Search products" className="input rounded-full bg-slate-100 py-2 pl-10" />
      {open && hits.length > 0 && (
        <ul className="card absolute right-0 top-12 z-50 w-full min-w-64 overflow-hidden">
          {hits.map((p) => <li key={p.id}><Link href={`/products/${p.slug}`} onClick={() => setOpen(false)} className="flex justify-between gap-3 px-4 py-2.5 text-sm hover:bg-slate-50"><span>{p.name}</span><b className="whitespace-nowrap">{money(p.price)}</b></Link></li>)}
        </ul>
      )}
    </form>
  );
}

export default function Header({ user }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { count, wishlist, bump } = useStore();
  useEffect(() => setOpen(false), [pathname]);
  const badge = "absolute -right-1 -top-1 grid min-w-4.5 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white";
  return (
    <header className="sticky top-0 z-40">
      <p className="bg-navy px-4 py-1.5 text-center text-xs text-white">Elevate your everyday tech · Free standard delivery on orders over {money(SITE.freeShippingFrom)}</p>
      <div className="border-b border-line bg-white/95 backdrop-blur">
        <div className="wrap flex h-16 items-center gap-3 lg:gap-6">
          <button className="xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}><Icon name={open ? "close" : "menu"} className="size-6" /></button>
          <Link href="/" aria-label="BijliBox home"><Logo /></Link>
          <nav className="hidden items-center gap-5 xl:flex">{NAV.map(([h, l]) => <Link key={h} href={h} className={`nav-link ${pathname === h ? "text-brand after:scale-x-100" : ""}`}>{l}</Link>)}</nav>
          <div className="ml-auto hidden w-56 md:block"><Search /></div>
          <div className="ml-auto flex items-center gap-3 md:ml-0">
            <Link href="/wishlist" aria-label="Wishlist" className="relative p-1"><Icon name="heart" />{wishlist.length > 0 && <span className={badge}>{wishlist.length}</span>}</Link>
            <Link href={user ? (user.role === "admin" ? "/admin" : "/account") : "/login"} aria-label={user ? "My account" : "Sign in"} className="p-1"><Icon name="user" /></Link>
            <Link href="/cart" aria-label={`Cart, ${count} items`} className="relative p-1">
              <motion.span key={bump} className="block" animate={bump ? { y: [0, -6, 0, -3, 0] } : {}}><Icon name="cart" /></motion.span>
              {count > 0 && <span className={badge}>{count}</span>}
            </Link>
          </div>
        </div>
        <div className="wrap pb-3 md:hidden"><Search /></div>
        <AnimatePresence>
          {open && <motion.nav initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-line xl:hidden">
            <div className="wrap grid py-2">{[...NAV, ["/compare", "Compare"], ["/track", "Track Order"], ["/contact", "Contact"]].map(([h, l]) => <Link key={h} href={h} className="py-2 text-sm font-medium">{l}</Link>)}</div>
          </motion.nav>}
        </AnimatePresence>
      </div>
    </header>
  );
}
