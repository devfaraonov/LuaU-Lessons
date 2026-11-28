"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

export default function Reveal({ children, delay = 0, y = 24, className = "", as = "div" }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "section" | "li" }) {
  const M = motion[as];
  return (
    <M initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </M>
  );
}

export function SectionTitle({ eyebrow, title, sub, center = true }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={`mb-10 ${center ? "text-center" : ""}`}>
      {eyebrow && <div className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">{eyebrow}</div>}
      <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">{title}</h2>
      {sub && <p className={`mt-3 max-w-2xl text-slate-400 ${center ? "mx-auto" : ""}`}>{sub}</p>}
    </Reveal>
  );
}
