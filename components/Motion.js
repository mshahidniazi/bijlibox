"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";

export function Reveal({ children, delay = 0, className = "" }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.5, delay }}>{children}</motion.div>;
}

export function Tilt({ children, className = "" }) {
  const [r, setR] = useState({ x: 0, y: 0 });
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} style={{ transformPerspective: 800 }} animate={{ rotateX: r.x, rotateY: r.y }}
      onPointerMove={(e) => { if (reduce || e.pointerType !== "mouse") return; const b = e.currentTarget.getBoundingClientRect(); setR({ x: -((e.clientY - b.top) / b.height - 0.5) * 10, y: ((e.clientX - b.left) / b.width - 0.5) * 10 }); }}
      onPointerLeave={() => setR({ x: 0, y: 0 })}>{children}</motion.div>
  );
}

export function HeroVisual() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const reduce = useReducedMotion();
  // Particle positions are fixed (not random) so server and browser render the same HTML.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div ref={ref} className="relative">
      <motion.div style={{ y: reduce ? 0 : y }}>
        <Tilt><img src="/images/hero.jpg" alt="Wireless earbuds and over-ear headphones with a blue light ring" width="1456" height="592" className="w-full animate-float [mask-image:radial-gradient(ellipse_at_center,black_58%,transparent_76%)]" /></Tilt>
      </motion.div>
      {mounted && !reduce && Array.from({ length: 14 }, (_, i) => (
        <motion.span key={i} aria-hidden="true" className="absolute size-1.5 rounded-full bg-cyan shadow-[0_0_8px_#06b6d4]" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%` }}
          animate={{ y: [0, -18, 0], opacity: [0.2, 0.9, 0.2] }} transition={{ duration: 4 + (i % 4), repeat: Infinity, delay: i * 0.25 }} />
      ))}
    </div>
  );
}
