"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ACHIEVEMENTS } from "@/data/achievements";
import { act, emptyState, levelOf, merge, payDaily, touch, XP, type Course, type State } from "@/lib/progress-core";
import Confetti from "./Confetti";
import { AnimatePresence, motion } from "framer-motion";

const KEY = "luaulab:progress:v1";
type User = { id: number; username: string } | null;
type Toast = { id: number; title: string; desc: string; icon: string };

type Ctx = {
  state: State;
  ready: boolean;
  course: Course;
  user: User;
  level: ReturnType<typeof levelOf>;
  completeLesson: (id: string, title: string, href: string) => void;
  recordQuiz: (id: string, title: string, correct: number, n: number) => void;
  recordTask: (id: string, title: string, ok: boolean) => void;
  toggleSaved: (id: string) => void;
  toggleFav: (id: string) => void;
  toggleProject: (id: string, title: string) => void;
  setLast: (href: string, title: string) => void;
  resetAll: () => void;
  authAction: (mode: "login" | "register", username: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
};

const C = createContext<Ctx | null>(null);
export const useProgress = () => {
  const v = useContext(C);
  if (!v) throw new Error("useProgress outside provider");
  return v;
};

export default function ProgressProvider({ course, children }: { course: Course; children: ReactNode }) {
  const [state, setState] = useState<State>(emptyState);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seen = useRef<Set<string> | null>(null);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let local = emptyState();
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) local = { ...emptyState(), ...JSON.parse(raw) };
    } catch {}
    setState(local);
    setReady(true);
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setUser(d.user);
          if (d.state) setState((p) => merge(p, { ...emptyState(), ...d.state }));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
    if (user) {
      if (syncTimer.current) clearTimeout(syncTimer.current);
      syncTimer.current = setTimeout(() => {
        fetch("/api/progress", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ state: stateRef.current }) }).catch(() => {});
      }, 1200);
    }
  }, [state, ready, user]);

  // достижения
  useEffect(() => {
    if (!ready) return;
    const unlocked = ACHIEVEMENTS.filter((a) => !state.ach[a.id] && a.check(state, course));
    if (unlocked.length) {
      setState((p) => {
        const n = { ...p, ach: { ...p.ach }, history: [...p.history] };
        for (const a of unlocked) {
          if (n.ach[a.id]) continue;
          n.ach[a.id] = Date.now();
          n.xp += XP.ach;
          n.history = [{ t: Date.now(), type: "ach" as const, label: `Достижение: ${a.title}`, xp: XP.ach }, ...n.history].slice(0, 80);
        }
        return n;
      });
    }
    if (seen.current === null) {
      seen.current = new Set(Object.keys(state.ach));
      return;
    }
    const fresh = Object.keys(state.ach).filter((k) => !seen.current!.has(k));
    if (fresh.length) {
      fresh.forEach((k) => seen.current!.add(k));
      const items = fresh.map((k) => ACHIEVEMENTS.find((a) => a.id === k)).filter(Boolean) as typeof ACHIEVEMENTS;
      setToasts((t) => [...t, ...items.map((a) => ({ id: Date.now() + Math.random(), title: a.title, desc: a.desc, icon: a.icon }))]);
    }
  }, [state, ready, course]);

  useEffect(() => {
    if (!toasts.length) return;
    const t = setTimeout(() => setToasts((x) => x.slice(1)), 5200);
    return () => clearTimeout(t);
  }, [toasts]);

  const mut = useCallback((fn: (s: State) => void) => {
    setState((p) => {
      const n: State = structuredClone(p);
      fn(n);
      return n;
    });
  }, []);

  const authAction = useCallback(async (mode: "login" | "register", username: string, password: string) => {
    try {
      const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const d = await r.json();
      if (!r.ok) return d.error || "Ошибка";
      setUser(d.user);
      setState((p) => (d.state ? merge(p, { ...emptyState(), ...d.state }) : p));
      return null;
    } catch {
      return "Нет соединения с сервером";
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      state, ready, course, user, level: levelOf(state.xp),
      completeLesson: (id, title, href) => mut((s) => act.completeLesson(s, id, title, href)),
      recordQuiz: (id, title, c, n) => mut((s) => act.quiz(s, id, title, c, n)),
      recordTask: (id, title, ok) => mut((s) => act.task(s, id, title, ok)),
      toggleSaved: (id) => mut((s) => act.toggle(s, "saved", id)),
      toggleFav: (id) => mut((s) => act.toggle(s, "favs", id)),
      toggleProject: (id, title) => mut((s) => act.project(s, id, title)),
      setLast: (href, title) => setState((p) => (p.last?.href === href ? p : { ...p, last: { href, title } })),
      resetAll: () => {
        const e = emptyState();
        touch(e);
        payDaily(e);
        setState(e);
        seen.current = new Set();
      },
      authAction, logout,
    }),
    [state, ready, course, user, mut, authAction, logout],
  );

  return (
    <C.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[min(92vw,360px)] flex-col gap-3" role="status" aria-live="polite">
        <AnimatePresence>
          {toasts.slice(0, 3).map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, x: 80, scale: 0.9 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 80 }} className="glass grad-border pointer-events-auto relative flex items-center gap-3 p-4 shadow-2xl shadow-violet-900/40">
              <Confetti count={26} />
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600/40 to-cyan-500/30 text-2xl animate-pop">{t.icon}</div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">Достижение получено · +{XP.ach} XP</div>
                <div className="font-semibold text-white">{t.title}</div>
                <div className="text-xs text-slate-400">{t.desc}</div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </C.Provider>
  );
}
