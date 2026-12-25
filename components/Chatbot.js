"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Icon from "./Icon";
import Art from "./Art";
import { send } from "./api";
import { money } from "@/lib/config";

const HELLO = { from: "bot", text: "Hello! 👋 How can I help you today?", suggestions: ["Find earbuds under Rs. 5,000", "Best headphones for gaming", "Compare Sonic X and Sonic Air", "Which earbuds have noise cancellation?", "Recommend a gift", "Track my order"] };

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([HELLO]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const context = useRef({});
  const list = useRef(null);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("bb:chat", show);
    return () => window.removeEventListener("bb:chat", show);
  }, []);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }); }, [messages, busy, open]);

  async function ask(text) {
    text = text.trim();
    if (!text || busy) return;
    setInput(""); setBusy(true);
    setMessages((m) => [...m, { from: "user", text }]);
    try {
      const out = await send("/api/chat", "POST", { message: text, context: context.current });
      context.current = out.context;
      setMessages((m) => [...m, { from: "bot", ...out }]);
    } catch (e) {
      setMessages((m) => [...m, { from: "bot", text: e.message }]);
    } finally { setBusy(false); }
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section aria-label="BijliBox shopping assistant" initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="card fixed bottom-24 right-3 z-50 flex h-[32rem] max-h-[calc(100dvh-8rem)] w-[min(23rem,calc(100vw-1.5rem))] flex-col overflow-hidden shadow-2xl">
            <header className="flex items-center justify-between bg-linear-to-r from-navy to-slate-deep px-4 py-3 text-white">
              <span className="text-sm font-semibold">BijliBox Assistant<span className="block text-[11px] font-normal text-slate-300"><span className="mr-1 inline-block size-2 rounded-full bg-ok" />Online</span></span>
              <button onClick={() => setOpen(false)} aria-label="Close chat"><Icon name="close" /></button>
            </header>
            <div ref={list} className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">
              {messages.map((m, i) => (
                <div key={i} className={m.from === "user" ? "flex justify-end" : ""}>
                  <div className={`w-fit max-w-[90%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${m.from === "user" ? "bg-brand text-white" : "bg-slate-100 text-navy"}`}>{m.text}</div>
                  {m.products?.map((p) => (
                    <Link key={p.slug} href={`/products/${p.slug}`} onClick={() => setOpen(false)} className="mt-2 flex items-center gap-3 rounded-xl border border-line p-2 hover:border-brand">
                      <Art icon={p.icon} color={p.color} image={p.image} alt={p.name} className="size-14 rounded-lg bg-slate-50" />
                      <span className="text-sm"><b className="block text-navy">{p.name}</b><span className="text-xs text-muted">{p.note}</span><span className="block font-semibold text-brand">{money(p.price)}</span></span>
                    </Link>
                  ))}
                  {i === messages.length - 1 && m.suggestions?.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{m.suggestions.map((s) => <button key={s} onClick={() => ask(s)} className="rounded-full border border-brand/30 bg-brand/5 px-3 py-1 text-xs font-medium text-brand hover:bg-brand/10">{s}</button>)}</div>}
                </div>
              ))}
              {busy && <p className="skeleton h-8 w-24" aria-label="Typing" />}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex gap-2 border-t border-line p-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} placeholder="Type your message..." aria-label="Message" className="input" />
              <button className="btn-primary px-3" aria-label="Send" disabled={busy}><Icon name="send" /></button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen(!open)} aria-label="Open shopping assistant" aria-expanded={open} className="fixed bottom-5 right-4 z-50 grid size-14 animate-glow place-items-center rounded-full bg-linear-to-br from-brand to-cyan text-white">
        <Icon name={open ? "close" : "chat"} className="size-6" />
      </button>
    </>
  );
}
