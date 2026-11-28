"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Award, BookMarked, CheckCircle2, Flame, LogIn, LogOut, RotateCcw, Star, Target, Trophy, XCircle } from "lucide-react";
import { useProgress } from "@/components/ProgressProvider";
import { ACHIEVEMENTS } from "@/data/achievements";
import { DAILY_GOALS } from "@/lib/progress-core";

type Props = { titles: Record<string, string>; modules: { id: string; title: string }[]; tasks: Record<string, string> };

export function Avatar({ name, size = 72 }: { name: string; size?: number }) {
  return <div className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-blue-500 to-cyan-400 font-extrabold text-white shadow-lg shadow-violet-900/50 ring-4 ring-white/10" style={{ width: size, height: size, fontSize: size / 2.2 }}>{(name[0] ?? "G").toUpperCase()}</div>;
}

export default function ProfileView({ titles, modules, tasks }: Props) {
  const { state, ready, level, user, course, logout, resetAll } = useProgress();
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { if (confirm) { const t = setTimeout(() => setConfirm(false), 4000); return () => clearTimeout(t); } }, [confirm]);
  if (!ready) return <div className="mx-auto max-w-5xl p-10"><div className="skeleton h-64" /></div>;

  const total = course.modules.reduce((a, m) => a + m.lessons.length, 0);
  const pct = total ? Math.round((state.completed.length / total) * 100) : 0;
  const unfinished = course.modules.filter((m) => m.lessons.some((l) => state.completed.includes(l)) && !m.lessons.every((l) => state.completed.includes(l))).flatMap((m) => m.lessons.filter((l) => !state.completed.includes(l))).slice(0, 6);
  const days = Array.from({ length: 35 }, (_, i) => { const d = new Date(Date.now() - (34 - i) * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; });
  const taskIds = Object.keys(state.tasks);
  const solvedTasks = taskIds.filter((t) => state.tasks[t].done).length;
  const name = user?.username ?? "Гость";
  const accuracy = state.stats.correct + state.stats.wrong ? Math.round((state.stats.correct / (state.stats.correct + state.stats.wrong)) * 100) : 0;
  const Sec = ({ t, children, icon }: { t: string; children: React.ReactNode; icon?: React.ReactNode }) => <section className="card p-5"><h2 className="mb-3 flex items-center gap-2 font-bold text-white">{icon}{t}</h2>{children}</section>;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="glass grad-border flex flex-col gap-5 p-6 md:flex-row md:items-center">
        <Avatar name={name} />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2"><h1 className="text-3xl font-extrabold text-white">{name}</h1>{!user && <span className="chip chip-amber">демо-режим · прогресс в браузере</span>}{user && <span className="chip chip-green">прогресс синхронизируется с сервером</span>}</div>
          <div className="mt-1 text-slate-300">Уровень {level.level} · {level.title} · <b className="text-cyan-300">{state.xp} XP</b></div>
          <div className="mt-3 h-3 max-w-md overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400" initial={{ width: 0 }} animate={{ width: `${(level.into / level.need) * 100}%` }} transition={{ duration: 1 }} /></div>
          <div className="mt-1 text-xs text-slate-400">{level.into}/{level.need} XP до уровня {level.level + 1}</div>
        </div>
        <div className="flex flex-col gap-2">
          {user ? <button className="btn btn-ghost btn-sm" onClick={logout}><LogOut size={14} />Выйти</button> : <Link href="/login" className="btn btn-primary btn-sm"><LogIn size={14} />Войти / Регистрация</Link>}
          <button className={`btn btn-sm ${confirm ? "!bg-red-600 text-white" : "btn-ghost"}`} onClick={() => (confirm ? (resetAll(), setConfirm(false)) : setConfirm(true))}><RotateCcw size={14} />{confirm ? "Точно сбросить?" : "Сбросить прогресс"}</button>
        </div>
      </motion.div>

      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[[`${pct}%`, "курса изучено", `${state.completed.length} из ${total} уроков`], [`${solvedTasks}`, "заданий решено", `попыток: ${taskIds.reduce((a, t) => a + state.tasks[t].att, 0)}`], [`${accuracy}%`, "точность ответов", `✔ ${state.stats.correct} · ✖ ${state.stats.wrong}`], [`${state.streak.count}`, "дней подряд", `активных дней: ${state.days.length}`]].map(([n, l, s]) => <div key={l} className="card p-4 text-center"><div className="grad-text text-3xl font-extrabold">{n}</div><div className="text-sm text-white">{l}</div><div className="text-xs text-slate-500">{s}</div></div>)}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Sec t="Ежедневные задания" icon={<Target size={18} className="text-cyan-300" />}>
          <ul className="space-y-3">{DAILY_GOALS.map((g) => { const v = Math.min(g.goal, state.daily[g.key]); const dn = state.daily.paid.includes(g.id); return <li key={g.id}><div className="mb-1 flex justify-between text-sm"><span className={dn ? "text-emerald-300" : "text-slate-200"}>{dn && <CheckCircle2 size={14} className="mr-1 inline" />}{g.title}</span><span className="text-xs text-slate-400">{v}/{g.goal} · +20 XP</span></div><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all" style={{ width: `${(v / g.goal) * 100}%` }} /></div></li>; })}</ul>
        </Sec>
        <Sec t="Активность (35 дней)" icon={<Flame size={18} className="text-amber-300" />}>
          <div className="grid grid-cols-7 gap-1.5">{days.map((d) => <div key={d} title={d} className={`aspect-square rounded-md ${state.days.includes(d) ? "bg-gradient-to-br from-violet-500 to-cyan-400" : "bg-white/5"}`} />)}</div>
        </Sec>
        <Sec t="Прогресс по модулям" icon={<BookMarked size={18} className="text-violet-300" />}>
          <ul className="max-h-72 space-y-2 overflow-auto pr-1">{modules.map((m) => { const ids = course.modules.find((x) => x.id === m.id)?.lessons ?? []; const d = ids.filter((l) => state.completed.includes(l)).length; return <li key={m.id}><Link href={`/learn/${m.id}`} className="flex items-center justify-between text-sm text-slate-200 hover:text-white"><span>{m.title}</span><span className="text-xs text-slate-500">{d}/{ids.length}</span></Link><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gradient-to-r from-violet-500 to-cyan-400" style={{ width: ids.length ? `${(d / ids.length) * 100}%` : 0 }} /></div></li>; })}</ul>
        </Sec>
        <Sec t="Незавершённые уроки">
          {unfinished.length ? <ul className="space-y-1.5 text-sm">{unfinished.map((l) => <li key={l}><Link href={`/learn/${l}`} className="text-cyan-300 hover:underline">{titles[l] ?? l}</Link></li>)}</ul> : <p className="text-sm text-slate-400">Нет начатых модулей с незавершёнными уроками. {state.last && <Link href={state.last.href} className="text-cyan-300 underline">Продолжить: {state.last.title}</Link>}</p>}
        </Sec>
        <Sec t={`Изученные темы (${state.completed.length})`}>
          {state.completed.length ? <div className="flex max-h-48 flex-wrap gap-1.5 overflow-auto">{state.completed.map((l) => <Link key={l} href={`/learn/${l}`} className="chip chip-green">{titles[l] ?? l}</Link>)}</div> : <p className="text-sm text-slate-400">Пока ничего. <Link href="/learn" className="text-cyan-300 underline">Начать обучение</Link></p>}
        </Sec>
        <Sec t={`Достижения (${Object.keys(state.ach).length}/${ACHIEVEMENTS.length})`} icon={<Award size={18} className="text-amber-300" />}>
          <div className="flex flex-wrap gap-2">{ACHIEVEMENTS.filter((a) => state.ach[a.id]).map((a) => <span key={a.id} title={a.desc} className="chip chip-amber !px-3 !py-1.5">{a.icon} {a.title}</span>)}{!Object.keys(state.ach).length && <p className="text-sm text-slate-400">Пока нет. <Link href="/achievements" className="text-cyan-300 underline">Посмотреть все</Link></p>}</div>
        </Sec>
        <Sec t="История практических заданий">
          {taskIds.length ? <ul className="space-y-1.5 text-sm">{taskIds.map((t) => <li key={t} className="flex items-center justify-between"><Link href={`/practice?task=${t}`} className="flex items-center gap-2 text-slate-200 hover:text-white">{state.tasks[t].done ? <CheckCircle2 size={14} className="text-emerald-400" /> : <XCircle size={14} className="text-slate-500" />}{tasks[t] ?? t}</Link><span className="text-xs text-slate-500">✔{state.tasks[t].ok} ✖{state.tasks[t].fail}</span></li>)}</ul> : <p className="text-sm text-slate-400">Заданий пока не было. <Link href="/practice" className="text-cyan-300 underline">Открыть практику</Link></p>}
        </Sec>
        <Sec t="Сохранённые статьи" icon={<Star size={18} className="text-cyan-300" />}>
          {state.saved.length ? <ul className="space-y-1.5 text-sm">{state.saved.map((l) => <li key={l}><Link href={`/learn/${l}`} className="text-cyan-300 hover:underline">{titles[l] ?? l}</Link></li>)}</ul> : <p className="text-sm text-slate-400">Нажмите «Сохранить статью» в уроке.</p>}
        </Sec>
        <Sec t="Избранное из документации">
          {state.favs.length ? <ul className="space-y-1.5 text-sm">{state.favs.map((f) => <li key={f}><Link href={`/docs/ref/${f}`} className="font-mono text-cyan-300 hover:underline">{f.split("/").slice(1).join(f.startsWith("class") ? ":" : ".")}</Link></li>)}</ul> : <p className="text-sm text-slate-400">Нажмите «В избранное» на странице функции.</p>}
        </Sec>
        <Sec t="История занятий" icon={<Trophy size={18} className="text-amber-300" />}>
          {state.history.length ? <ul className="max-h-64 space-y-2 overflow-auto pr-1 text-sm">{state.history.slice(0, 25).map((h, i) => <li key={i} className="flex items-start justify-between gap-3"><span className="text-slate-300">{h.href ? <Link href={h.href} className="hover:text-white">{h.label}</Link> : h.label}<span className="block text-[11px] text-slate-500">{new Date(h.t).toLocaleString("ru-RU")}</span></span>{h.xp > 0 && <span className="shrink-0 text-xs font-bold text-cyan-300">+{h.xp} XP</span>}</li>)}</ul> : <p className="text-sm text-slate-400">История пуста.</p>}
        </Sec>
      </div>
    </div>
  );
}
