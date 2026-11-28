"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, BookOpen, BugPlay, Code2, Flame, Home, Layers, LibraryBig, Menu, Search, Sparkles, Terminal, User, X, FlaskConical, HelpCircle, Link2, Briefcase } from "lucide-react";
import Logo from "./Logo";
import SearchDialog from "./SearchDialog";
import { useProgress } from "./ProgressProvider";

const NAV = [
  { href: "/", label: "Главная", icon: Home },
  { href: "/learn", label: "Обучение", icon: BookOpen },
  { href: "/practice", label: "Практика", icon: Terminal },
  { href: "/docs", label: "Документация", icon: LibraryBig },
  { href: "/api-reference", label: "Справочник API", icon: Code2 },
  { href: "/projects", label: "Проекты", icon: Briefcase },
  { href: "/glossary", label: "Словарь", icon: Layers },
  { href: "/errors", label: "Ошибки", icon: BugPlay },
  { href: "/achievements", label: "Достижения", icon: Award },
  { href: "/profile", label: "Профиль", icon: User },
];
const EXTRA = [
  { href: "/demos", label: "Попробуй сам", icon: FlaskConical },
  { href: "/faq", label: "FAQ", icon: HelpCircle },
  { href: "/resources", label: "Материалы", icon: Link2 },
];

function BgFX() {
  const dots = Array.from({ length: 26 }, (_, i) => ({ l: (i * 37) % 100, t: (i * 53) % 100, d: 3 + (i % 5), s: 1 + (i % 3) }));
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-violet-600/20 blur-[120px]" style={{ animation: "drift 22s ease-in-out infinite" }} />
      <div className="absolute -right-40 top-1/4 h-[520px] w-[520px] rounded-full bg-cyan-500/15 blur-[120px]" style={{ animation: "drift 28s ease-in-out infinite reverse" }} />
      <div className="absolute bottom-0 left-1/3 h-[420px] w-[420px] rounded-full bg-blue-600/15 blur-[120px]" style={{ animation: "drift 34s ease-in-out infinite" }} />
      <div className="grid-bg absolute inset-0 opacity-70" />
      {dots.map((d, i) => (
        <span key={i} className="absolute rounded-full bg-cyan-200" style={{ left: `${d.l}%`, top: `${d.t}%`, width: d.s, height: d.s, animation: `twinkle ${d.d}s ease-in-out ${i * 0.3}s infinite` }} />
      ))}
    </div>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const { state, level, ready } = useProgress();

  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable || t.closest?.(".monaco-editor"));
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch((s) => !s); }
      else if (e.key === "/" && !typing) { e.preventDefault(); setSearch(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const active = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
  const pct = ready ? Math.round((level.into / level.need) * 100) : 0;

  const NavList = (
    <nav aria-label="Основная навигация" className="flex flex-col gap-1">
      {NAV.map((n) => {
        const A = active(n.href);
        return (
          <Link key={n.href} href={n.href} aria-current={A ? "page" : undefined} className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${A ? "text-white" : "text-slate-400 hover:text-white"}`}>
            {A && <motion.span layoutId="navpill" className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600/30 to-cyan-500/10 ring-1 ring-violet-400/30" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <n.icon size={18} className={`relative transition group-hover:scale-110 ${A ? "text-cyan-300" : ""}`} />
            <span className="relative">{n.label}</span>
          </Link>
        );
      })}
      <div className="my-3 h-px bg-white/10" />
      {EXTRA.map((n) => (
        <Link key={n.href} href={n.href} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${active(n.href) ? "text-white" : "text-slate-500 hover:text-white"}`}>
          <n.icon size={16} />
          {n.label}
        </Link>
      ))}
    </nav>
  );

  const Card = (
    <Link href="/profile" className="glass block p-3 transition hover:border-violet-400/40">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-semibold text-white">Ур. {ready ? level.level : 1} · {level.title}</span>
        <span className="flex items-center gap-1 text-amber-300"><Flame size={13} />{ready ? state.streak.count : 0}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
      </div>
      <div className="mt-1.5 text-[11px] text-slate-400">{ready ? state.xp : 0} XP · до следующего уровня {ready ? level.need - level.into : 200}</div>
    </Link>
  );

  return (
    <div className="min-h-screen">
      <BgFX />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-violet-600 focus:px-3 focus:py-2 focus:text-white">К содержимому</a>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col gap-5 border-r border-white/10 bg-ink-950/70 p-4 backdrop-blur-xl lg:flex">
        <Link href="/" aria-label="LuauLab — главная" className="px-2 pt-1"><Logo /></Link>
        <button onClick={() => setSearch(true)} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-400 transition hover:border-violet-400/40 hover:text-white">
          <Search size={15} /> Поиск <kbd className="ml-auto rounded bg-white/10 px-1.5 py-0.5 text-[10px]">Ctrl K</kbd>
        </button>
        <div className="-mx-1 flex-1 overflow-y-auto px-1">{NavList}</div>
        {Card}
      </aside>

      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-ink-950/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link href="/" aria-label="LuauLab — главная"><Logo size={30} /></Link>
        <div className="flex items-center gap-1">
          <button onClick={() => setSearch(true)} aria-label="Поиск" className="rounded-lg p-2 text-slate-300 hover:bg-white/10"><Search size={20} /></button>
          <button onClick={() => setMenu(true)} aria-label="Открыть меню" className="rounded-lg p-2 text-slate-300 hover:bg-white/10"><Menu size={22} /></button>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMenu(false)} />
            <motion.div className="absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col gap-4 overflow-y-auto border-l border-white/10 bg-ink-900 p-4" initial={{ x: 320 }} animate={{ x: 0 }} exit={{ x: 320 }} transition={{ type: "spring", damping: 28, stiffness: 300 }}>
              <div className="flex items-center justify-between"><Logo size={28} /><button onClick={() => setMenu(false)} aria-label="Закрыть меню" className="rounded-lg p-2 hover:bg-white/10"><X size={20} /></button></div>
              {NavList}
              {Card}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main" className="lg:pl-64">{children}</main>
      <SearchDialog open={search} onClose={() => setSearch(false)} />
      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500 lg:pl-64">
        <Sparkles size={12} className="mr-1 inline text-violet-400" />LuauLab — независимый учебный проект. Не связан с Roblox Corporation. Roblox и Luau — товарные знаки и проекты их владельцев.
      </footer>
    </div>
  );
}
