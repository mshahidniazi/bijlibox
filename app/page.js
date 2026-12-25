import Link from "next/link";
import Grid from "@/components/Grid";
import Art from "@/components/Art";
import Icon from "@/components/Icon";
import OpenChat from "@/components/OpenChat";
import { HeroVisual, Reveal } from "@/components/Motion";
import { readDb } from "@/lib/db";
import { listProducts } from "@/lib/shop";

function Section({ id, eyebrow, title, href, children }) {
  return (
    <section id={id} className="wrap mt-16 scroll-mt-28">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div><p className="eyebrow">{eyebrow}</p><h2 className="h-section">{title}</h2></div>
        {href && <Link href={href} className="whitespace-nowrap text-sm font-semibold text-brand">View all →</Link>}
      </div>
      {children}
    </section>
  );
}

export default function Home() {
  const db = readDb();
  const all = listProducts(db);
  const flag = (f) => all.filter((p) => p.flags.includes(f)).slice(0, 4);
  const offers = [...all].sort((a, b) => b.discount - a.discount).slice(0, 4);
  return (
    <>
      <section className="hero-bg overflow-hidden pb-24 pt-10 text-white">
        <div className="wrap grid items-center gap-6 lg:grid-cols-[2fr_3fr]">
          <Reveal>
            <h1 className="text-5xl font-extrabold text-white lg:text-6xl">Sound that <span className="block bg-linear-to-r from-cyan to-sky-400 bg-clip-text text-transparent">moves you.</span></h1>
            <p className="mt-5 max-w-md text-slate-200">Discover extraordinary sound, intelligent technology and everyday essentials designed for a better experience.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-primary">Explore Collection →</Link>
              <Link href="#new-arrivals" className="btn border border-white/50 text-white hover:bg-white/10">▷ Discover What's New</Link>
            </div>
          </Reveal>
          <HeroVisual />
        </div>
      </section>

      <div className="wrap relative -mt-16">
        <nav aria-label="Categories" className="card grid grid-cols-4 overflow-hidden lg:grid-cols-8">
          {db.categories.map((c) => (
            <Link key={c.slug} href={`/categories/${c.slug}`} className="group flex flex-col items-center gap-1 border-b border-r border-line p-3 text-center text-xs font-semibold text-navy hover:bg-brand/5">
              <Art icon={c.icon} color="#1d2939" className="size-14 transition duration-300 group-hover:-translate-y-1 group-hover:scale-110 sm:size-16" />{c.name}
            </Link>
          ))}
        </nav>
      </div>

      <Section eyebrow="Trending products" title="Made to be experienced." href="/shop"><Grid products={flag("trending")} /></Section>
      <Section eyebrow="Featured" title="Hand-picked for you" href="/shop"><Grid products={flag("featured")} /></Section>

      <section className="wrap mt-16 grid gap-5 md:grid-cols-2">
        {db.banners.filter((b) => b.active).map((b, i) => (
          <Reveal key={b.id} delay={i * 0.1}>
            <div className="h-full rounded-3xl bg-linear-to-br from-navy via-[#1d4ed8] to-cyan p-8 text-white">
              <h2 className="text-2xl font-bold text-white sm:text-3xl">{b.title} <span className="block text-cyan-300">{b.highlight}</span></h2>
              <p className="mt-3 max-w-sm text-sm text-slate-200">{b.text}</p>
              <Link href={b.href} className="btn mt-5 bg-white text-navy">{b.cta} →</Link>
            </div>
          </Reveal>
        ))}
      </section>

      <Section id="new-arrivals" eyebrow="Just landed" title="New arrivals" href="/shop"><Grid products={flag("new")} /></Section>
      <Section eyebrow="Special offers" title="Biggest savings" href="/shop?sort=discount"><Grid products={offers} /></Section>
      <Section eyebrow="Customer favourites" title="Best sellers" href="/shop"><Grid products={flag("bestseller")} /></Section>

      <Reveal className="wrap mt-16">
        <div className="hero-bg rounded-3xl p-8 text-white sm:p-10">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Your next favourite tech. Found by AI.</h2>
          <p className="mt-3 max-w-xl text-sm text-slate-200">Shopping for technology shouldn't feel complicated. Tell our shopping assistant what you need and your budget.</p>
          <OpenChat className="btn-primary mt-5">Meet your AI assistant →</OpenChat>
        </div>
      </Reveal>

      <div className="wrap mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[["shield", "Quality Products", "12 month warranty"], ["truck", "Fast Delivery", "Across Pakistan"], ["support", "Reliable Support", "Chat, call or email"], ["undo", "Easy Returns", "7-day return window"]].map(([i, t, s]) => (
          <div key={t} className="card flex items-center gap-3 p-4"><Icon name={i} className="size-7 shrink-0 text-brand" /><p className="text-sm font-semibold text-navy">{t}<span className="block text-xs font-normal text-muted">{s}</span></p></div>
        ))}
      </div>
    </>
  );
}
