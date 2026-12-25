"use client";
import Link from "next/link";
import { motion } from "motion/react";
import Art from "./Art";
import Icon from "./Icon";
import { useStore } from "./Providers";
import { money } from "@/lib/config";

export function WishButton({ id, className = "" }) {
  const { wishlist, toggleWish } = useStore();
  const on = wishlist.includes(id);
  return (
    <motion.button key={String(on)} initial={{ scale: on ? 0.6 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}
      onClick={() => toggleWish(id)} aria-pressed={on} aria-label={on ? "Remove from wishlist" : "Add to wishlist"}
      className={`grid size-9 place-items-center rounded-full border border-line bg-white ${on ? "text-red-500" : "text-navy"} ${className}`}>
      <Icon name="heart" className="size-4.5" filled={on} />
    </motion.button>
  );
}

export default function ProductCard({ p, index = 0 }) {
  const { add } = useStore();
  return (
    <motion.article initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: (index % 4) * 0.1 }}
      className="card group relative flex flex-col p-3 transition duration-250 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10">
      {p.discount > 0 && <span className="badge absolute left-3 top-3 z-10 bg-ok text-white">{p.discount}% OFF</span>}
      <WishButton id={p.id} className="absolute right-3 top-3 z-10" />
      <Link href={`/products/${p.slug}`} className="block overflow-hidden rounded-xl bg-linear-to-b from-slate-50 to-slate-100">
        <Art icon={p.icon} color={p.color} image={p.image} alt={p.name} className="aspect-square w-full p-4 transition duration-400 group-hover:scale-110" />
      </Link>
      <div className="flex flex-1 flex-col pt-3">
        <p className="text-xs text-muted">{p.reviewCount ? <><span className="text-amber-500">★</span> {p.rating} ({p.reviewCount})</> : "No reviews yet"}</p>
        <Link href={`/products/${p.slug}`} className="mt-0.5 font-semibold text-navy hover:text-brand">{p.name}</Link>
        <p className="text-xs text-muted">{p.categoryName}</p>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2"><span className="text-base font-bold text-navy">{money(p.price)}</span>{p.discount > 0 && <s className="text-xs text-muted">{money(p.oldPrice)}</s>}</p>
        <button disabled={p.stock < 1} onClick={() => add(p.id, 1, p.name)} className="btn-primary btn-sm mt-3 w-full"><Icon name="cart" className="size-4" />{p.stock < 1 ? "Out of stock" : "Add to Cart"}</button>
      </div>
    </motion.article>
  );
}
