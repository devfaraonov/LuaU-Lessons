"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Star } from "lucide-react";
import { useProgress } from "@/components/ProgressProvider";

export function FavButton({ id, title }: { id: string; title: string }) {
  const { state, ready, toggleFav } = useProgress();
  const on = ready && state.favs.includes(id);
  return (
    <button onClick={() => toggleFav(id)} aria-pressed={on} title={title} className={`btn btn-sm ${on ? "btn-primary" : "btn-ghost"}`}>
      <Star size={14} className={on ? "fill-white" : ""} />{on ? "В избранном" : "В избранное"}
    </button>
  );
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function DocsFilters({ cats, base = "/docs", showCat = true, tabs }: { cats?: { name: string; count: number }[]; base?: string; showCat?: boolean; tabs?: { v: string; label: string }[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [q, setQ] = useState(sp.get("q") ?? "");
  useEffect(() => setQ(sp.get("q") ?? ""), [sp]);
  const set = (k: string, v: string | null) => {
    const n = new URLSearchParams(sp.toString());
    if (v) n.set(k, v); else n.delete(k);
    if (k !== "page") n.delete("page");
    router.replace(`${path}?${n.toString()}`, { scroll: false });
  };
  useEffect(() => {
    const t = setTimeout(() => { if ((sp.get("q") ?? "") !== q) set("q", q || null); }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  const cat = sp.get("cat") ?? "";
  const layer = sp.get("layer") ?? "";
  const letter = sp.get("letter") ?? "";
  const tab = sp.get("tab") ?? tabs?.[0]?.v;
  return (
    <div className="space-y-3">
      {tabs && <div className="flex flex-wrap gap-2" role="tablist">{tabs.map((t) => <button key={t.v} role="tab" aria-selected={tab === t.v} onClick={() => set("tab", t.v)} className={`btn btn-sm ${tab === t.v ? "btn-primary" : "btn-ghost"}`}>{t.label}</button>)}</div>}
      <div className="flex flex-col gap-3 md:flex-row">
        <label className="relative flex-1"><span className="sr-only">Поиск по справочнику</span>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input className="input !pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Connect, task.wait, Players.PlayerAdded, TweenService:Create, параметр или тип…" />
        </label>
        {showCat && cats && (
          <select aria-label="Категория" className="input md:w-64" value={cat} onChange={(e) => set("cat", e.target.value || null)}>
            <option value="">Все категории</option>
            {cats.map((c) => <option key={c.name} value={c.name}>{c.name} ({c.count.toLocaleString("ru-RU")})</option>)}
          </select>
        )}
        <select aria-label="Уровень документации" className="input md:w-56" value={layer} onChange={(e) => set("layer", e.target.value || null)}>
          <option value="">Все уровни</option><option value="lang">Язык Luau</option><option value="stdlib">Стандартные библиотеки</option><option value="engine">API Roblox</option>
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-1" aria-label="Алфавитный указатель">
        <span className="mr-1 text-xs text-slate-500">Указатель:</span>
        {LETTERS.map((l) => <button key={l} onClick={() => set("letter", letter === l ? null : l)} aria-pressed={letter === l} className={`h-7 w-7 rounded-md text-xs font-semibold transition ${letter === l ? "bg-violet-600 text-white" : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"}`}>{l}</button>)}
        {(cat || layer || letter || q) && <button className="ml-2 text-xs text-cyan-300 hover:underline" onClick={() => router.replace(base)}>Сбросить</button>}
      </div>
      <input type="hidden" value={base} readOnly />
    </div>
  );
}

type M = { n: string; k: string; s: string; t?: string; sig?: string; dp: boolean; from?: string; cls: string };
export function ClassMembers({ members }: { members: M[] }) {
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [showInh, setShowInh] = useState(false);
  const tabs = [["all", "Все"], ["prop", "Свойства"], ["method", "Методы"], ["event", "События"], ["callback", "Callbacks"]];
  const list = members.filter((m) => (tab === "all" || m.k === tab) && (showInh || !m.from) && (!q || m.n.toLowerCase().includes(q.toLowerCase()) || m.s.toLowerCase().includes(q.toLowerCase())));
  const inh = members.filter((m) => m.from).length;
  const KL: Record<string, string> = { prop: "Свойство", method: "Метод", event: "Событие", callback: "Callback" };
  return (
    <div>
      <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap gap-2">{tabs.map(([v, l]) => <button key={v} onClick={() => setTab(v)} className={`btn btn-sm ${tab === v ? "btn-primary" : "btn-ghost"}`}>{l} ({v === "all" ? members.filter((m) => showInh || !m.from).length : members.filter((m) => m.k === v && (showInh || !m.from)).length})</button>)}</div>
        <input className="input md:ml-auto md:w-64" placeholder="Фильтр по члену…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Фильтр членов класса" />
      </div>
      {inh > 0 && <label className="mb-3 flex items-center gap-2 text-sm text-slate-400"><input type="checkbox" checked={showInh} onChange={(e) => setShowInh(e.target.checked)} /> Показать унаследованные члены ({inh})</label>}
      <ul className="grid gap-2">
        {list.map((m) => (
          <li key={m.cls + m.k + m.n}>
            <Link href={`/docs/ref/class/${m.cls}/${m.n}`} className="card card-hover flex flex-col gap-1 p-3 sm:flex-row sm:items-center sm:gap-3">
              <span className={`chip shrink-0 ${m.k === "event" ? "chip-green" : m.k === "method" ? "chip-cyan" : m.k === "callback" ? "chip-amber" : ""}`}>{KL[m.k]}</span>
              <span className="shrink-0 font-mono text-sm font-semibold text-white">{m.n}{m.sig ? <span className="font-normal text-slate-400">({m.sig})</span> : null}</span>
              {m.t && <span className="shrink-0 font-mono text-xs text-cyan-300">: {m.t}</span>}
              <span className="min-w-0 flex-1 truncate text-sm text-slate-400">{m.s}</span>
              {m.from && <span className="chip chip-gray shrink-0">из {m.from}</span>}
              {m.dp && <span className="chip chip-red shrink-0">устарел</span>}
            </Link>
          </li>
        ))}
      </ul>
      {!list.length && <div className="card p-8 text-center text-slate-400">Нет подходящих членов.</div>}
    </div>
  );
}
