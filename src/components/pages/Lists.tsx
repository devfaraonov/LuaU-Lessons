"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { ERRORS, FAQ, GLOSSARY } from "@/data/misc";

const SearchBox = ({ q, set, ph }: { q: string; set: (s: string) => void; ph: string }) => (
  <label className="relative mb-6 block"><span className="sr-only">{ph}</span><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input className="input !pl-9" placeholder={ph} value={q} onChange={(e) => set(e.target.value)} /></label>
);

export function Glossary() {
  const [q, setQ] = useState("");
  const list = useMemo(() => GLOSSARY.filter((g) => (g.term + " " + (g.en ?? "") + " " + g.def).toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.term.localeCompare(b.term, "ru")), [q]);
  return (
    <div>
      <SearchBox q={q} set={setQ} ph="Найти термин…" />
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((g) => <motion.div layout key={g.term} className="card p-4"><div className="flex items-baseline gap-2"><h2 className="font-bold text-white">{g.term}</h2>{g.en && <span className="font-mono text-xs text-cyan-300">{g.en}</span>}</div><p className="mt-1 text-sm leading-relaxed text-slate-300">{g.def}</p></motion.div>)}
      </div>
      {!list.length && <div className="card p-8 text-center text-slate-400">Термин не найден.</div>}
    </div>
  );
}

export function Errors() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const list = ERRORS.map((e, i) => ({ ...e, i })).filter((e) => (e.msg + e.cause + e.fix).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <SearchBox q={q} set={setQ} ph="Вставьте текст ошибки или слово из него…" />
      <div className="space-y-3">
        {list.map((e) => (
          <div key={e.i} className="card overflow-hidden">
            <button aria-expanded={open === e.i} onClick={() => setOpen(open === e.i ? null : e.i)} className="flex w-full items-center justify-between gap-3 p-4 text-left"><code className="font-mono text-sm text-red-300">{e.msg}</code><ChevronDown size={18} className={`shrink-0 transition ${open === e.i ? "rotate-180" : ""}`} /></button>
            <AnimatePresence initial={false}>{open === e.i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="space-y-4 px-4 pb-5 text-sm text-slate-300">
                  <p><b className="text-amber-300">Причина:</b> {e.cause}</p><p><b className="text-emerald-300">Как исправить:</b> {e.fix}</p>
                  <div className="grid gap-3 lg:grid-cols-2"><div><div className="mb-1 text-xs font-bold uppercase text-red-300">Неправильно</div><CodeBlock code={e.bad} lineNumbers={false} /></div><div><div className="mb-1 text-xs font-bold uppercase text-emerald-300">Правильно</div><CodeBlock code={e.good} lineNumbers={false} /></div></div>
                </div>
              </motion.div>
            )}</AnimatePresence>
          </div>
        ))}
        {!list.length && <div className="card p-8 text-center text-slate-400">Такой ошибки в каталоге пока нет.</div>}
      </div>
    </div>
  );
}

export function FaqList() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {FAQ.map((f, i) => (
        <div key={f.q} className="card overflow-hidden">
          <button className="flex w-full items-center justify-between gap-3 p-4 text-left font-semibold text-white" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{f.q}<ChevronDown size={18} className={`shrink-0 transition ${open === i ? "rotate-180 text-cyan-300" : "text-slate-500"}`} /></button>
          <AnimatePresence initial={false}>{open === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><p className="px-4 pb-4 text-sm leading-relaxed text-slate-300">{f.a}</p></motion.div>}</AnimatePresence>
        </div>
      ))}
    </div>
  );
}
