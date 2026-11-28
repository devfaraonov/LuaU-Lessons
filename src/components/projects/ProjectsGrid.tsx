"use client";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Icon from "@/components/Icon";
import { PROJECTS } from "@/data/projects";
import { useProgress } from "@/components/ProgressProvider";

export const LEVELS = ["", "Начальный", "Средний", "Сложный", "Финальный"];

export function Thumb({ p, h = "h-32" }: { p: { icon: string; color: string }; h?: string }) {
  return (
    <div className={`relative flex ${h} items-center justify-center overflow-hidden bg-gradient-to-br ${p.color}`}>
      <div className="grid-bg absolute inset-0 opacity-40" />
      <div className="absolute -left-6 -top-6 h-24 w-24 rounded-full bg-white/20 blur-2xl" />
      <motion.div whileHover={{ rotate: 8, scale: 1.1 }} className="relative"><Icon name={p.icon} size={50} className="text-white drop-shadow-lg" /></motion.div>
    </div>
  );
}

export default function ProjectsGrid() {
  const [lv, setLv] = useState(0);
  const { state, ready } = useProgress();
  const list = PROJECTS.filter((p) => !lv || p.level === lv);
  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">{[0, 1, 2, 3, 4].map((l) => <button key={l} onClick={() => setLv(l)} aria-pressed={lv === l} className={`btn btn-sm ${lv === l ? "btn-primary" : "btn-ghost"}`}>{l ? LEVELS[l] : "Все"}</button>)}</div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.4) }}>
            <Link href={`/projects/${p.id}`} className="card card-hover block overflow-hidden">
              <Thumb p={p} />
              <div className="p-4">
                <div className="mb-2 flex items-center justify-between"><span className="chip chip-gray">{LEVELS[p.level]}</span>{ready && state.projects.includes(p.id) && <span className="chip chip-green"><Check size={12} />Готово</span>}</div>
                <h2 className="font-bold text-white">{p.title}</h2><p className="mt-1 line-clamp-2 text-sm text-slate-400">{p.summary}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
