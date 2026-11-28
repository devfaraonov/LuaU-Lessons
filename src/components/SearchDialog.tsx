"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CornerDownLeft, Search, X } from "lucide-react";

type R = { id: string; n: string; par?: string; c: string; s: string; k: string; lay: string; href: string; full: string; tg: string[] };
const LAYER: Record<string, { t: string; cls: string }> = { lang: { t: "Luau", cls: "chip" }, stdlib: { t: "Stdlib", cls: "chip-cyan" }, engine: { t: "Roblox", cls: "chip-amber" }, course: { t: "Урок", cls: "chip-green" } };

export default function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<R[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 50);
    else setQ("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(q)}&limit=10`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => {
          setRes(d.results);
          setTotal(d.total);
          setSel(0);
          setLoading(false);
        })
        .catch(() => {});
    }, 140);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, open]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 p-4 pt-[10vh] backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label="Поиск" className="glass grad-border w-full max-w-2xl overflow-hidden shadow-2xl shadow-violet-950/60" initial={{ y: -20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: -10, scale: 0.98 }} onMouseDown={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <Search size={18} className="text-cyan-300" />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(res.length - 1, s + 1)); }
                  else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
                  else if (e.key === "Enter") { e.preventDefault(); if (res[sel]) go(res[sel].href); else go(`/docs?q=${encodeURIComponent(q)}`); }
                  else if (e.key === "Escape") onClose();
                }}
                placeholder="Поиск: Connect, task.wait, Players.PlayerAdded, TweenService:Create…"
                className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                aria-label="Поисковый запрос"
              />
              {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />}
              <button onClick={onClose} aria-label="Закрыть поиск" className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"><X size={16} /></button>
            </div>
            <ul className="max-h-[55vh] overflow-auto p-2" role="listbox">
              {res.map((r, i) => (
                <li key={r.id} role="option" aria-selected={i === sel}>
                  <button onMouseEnter={() => setSel(i)} onClick={() => go(r.href)} className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left transition ${i === sel ? "bg-violet-500/20" : "hover:bg-white/5"}`}>
                    <span className={`chip mt-0.5 shrink-0 ${LAYER[r.lay]?.cls}`}>{LAYER[r.lay]?.t}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-sm font-semibold text-white">{r.id.startsWith("learn/") || r.k === "luau" ? r.n : r.full}</span>
                      <span className="block truncate text-xs text-slate-400">{r.c}{r.s ? " — " + r.s : ""}</span>
                    </span>
                    {i === sel && <CornerDownLeft size={14} className="mt-1 shrink-0 text-slate-400" />}
                  </button>
                </li>
              ))}
              {!res.length && !loading && <li className="px-3 py-8 text-center text-sm text-slate-400">Ничего не найдено. Попробуйте другое слово.</li>}
            </ul>
            <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-xs text-slate-400">
              <span>↑↓ — выбор · Enter — открыть · Esc — закрыть</span>
              <button onClick={() => go(`/docs?q=${encodeURIComponent(q)}`)} className="inline-flex items-center gap-1 text-cyan-300 hover:underline">Все результаты{total ? ` (${total})` : ""}<ArrowRight size={12} /></button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
