"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Lock, Medal } from "lucide-react";
import { useProgress } from "@/components/ProgressProvider";
import { ACHIEVEMENTS } from "@/data/achievements";
import { moduleDone } from "@/lib/progress-core";
import { Avatar } from "./ProfileView";

const TIER: Record<string, string> = { bronze: "from-amber-700 to-amber-500", silver: "from-slate-400 to-slate-200", gold: "from-yellow-400 to-amber-300", legend: "from-fuchsia-500 via-violet-500 to-cyan-400" };

export default function AchievementsView({ modules }: { modules: { id: string; title: string }[] }) {
  const { state, ready, course, user } = useProgress();
  const [rows, setRows] = useState<{ username: string; xp: number; completed: number }[] | null>(null);
  useEffect(() => { fetch("/api/leaderboard").then((r) => r.json()).then((d) => setRows(d.rows)).catch(() => setRows([])); }, [state.xp]);
  const got = ready ? Object.keys(state.ach).length : 0;
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-4xl font-extrabold text-white">Достижения</h1>
      <p className="mb-8 mt-2 text-slate-400">Получено {got} из {ACHIEVEMENTS.length}. Каждое достижение даёт +25 XP.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((a, i) => {
          const on = ready && !!state.ach[a.id];
          return (
            <motion.div key={a.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className={`card relative overflow-hidden p-4 ${on ? "" : "opacity-60"}`}>
              <div className="flex items-center gap-3">
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl ${on ? `bg-gradient-to-br ${TIER[a.tier]} shadow-lg` : "bg-white/5 grayscale"}`}>{on ? a.icon : <Lock size={22} className="text-slate-500" />}</div>
                <div><div className="font-bold text-white">{a.title}</div><div className="text-xs text-slate-400">{a.desc}</div>{on && <div className="mt-1 text-[11px] text-emerald-300">Получено {new Date(state.ach[a.id]).toLocaleDateString("ru-RU")}</div>}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <h2 className="mb-4 mt-12 text-2xl font-bold text-white">Значки за модули</h2>
      <div className="flex flex-wrap gap-2">{modules.map((m) => { const d = ready && moduleDone(state, course, m.id); return <span key={m.id} className={`chip !px-3 !py-1.5 ${d ? "chip-green" : "chip-gray opacity-60"}`}><Medal size={13} />{m.title}</span>; })}</div>

      <h2 className="mb-4 mt-12 text-2xl font-bold text-white">Таблица результатов</h2>
      <div className="card overflow-hidden">
        {rows === null ? <div className="skeleton m-4 h-32" /> : rows.length ? (
          <table className="w-full text-left text-sm"><thead className="bg-white/5 text-xs uppercase text-slate-400"><tr><th className="p-3">#</th><th className="p-3">Ученик</th><th className="p-3">Уроков</th><th className="p-3 text-right">XP</th></tr></thead>
            <tbody className="divide-y divide-white/5">{rows.map((r, i) => <tr key={r.username} className={user?.username === r.username ? "bg-violet-500/10" : ""}><td className="p-3 text-slate-400">{i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</td><td className="p-3"><span className="flex items-center gap-2 text-white"><Avatar name={r.username} size={26} />{r.username}</span></td><td className="p-3 text-slate-300">{r.completed}</td><td className="p-3 text-right font-bold text-cyan-300">{r.xp}</td></tr>)}</tbody></table>
        ) : <p className="p-6 text-center text-sm text-slate-400">В таблице пока никого. Зарегистрируйтесь и пройдите первый урок — вы станете первым!</p>}
      </div>
      <p className="mt-2 text-xs text-slate-500">В таблице — только зарегистрированные пользователи этой платформы (реальные данные из базы).</p>
    </div>
  );
}
