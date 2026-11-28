"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Terminal } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import Confetti from "@/components/Confetti";
import { useProgress } from "@/components/ProgressProvider";
import type { Project } from "@/data/projects";
import { Thumb, LEVELS } from "./ProjectsGrid";

export default function ProjectDetail({ p, needs }: { p: Project; needs: { href: string; label: string }[] }) {
  const { state, ready, toggleProject } = useProgress();
  const router = useRouter();
  const done = ready && state.projects.includes(p.id);
  const [checked, setChecked] = useState<boolean[]>(() => p.checklist.map(() => false));
  const [burst, setBurst] = useState(0);
  const all = checked.every(Boolean);
  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <Link href="/projects" className="text-sm text-slate-400 hover:text-white">← Все проекты</Link>
      <div className="relative mt-4 overflow-hidden rounded-2xl"><Thumb p={p} h="h-44" /></div>
      <div className="mt-5 flex flex-wrap items-center gap-2"><span className="chip chip-gray">{LEVELS[p.level]}</span>{done && <span className="chip chip-green"><Check size={12} />Завершён</span>}</div>
      <h1 className="mt-2 text-3xl font-extrabold text-white md:text-4xl">{p.title}</h1>
      <p className="mt-2 text-lg text-slate-300">{p.summary}</p>

      <h2 className="mb-3 mt-8 text-xl font-bold text-white">Необходимые знания</h2>
      <div className="flex flex-wrap gap-2">{needs.map((n) => <Link key={n.href} href={n.href} className="chip chip-green !px-3 !py-1.5">{n.label}</Link>)}</div>

      <h2 className="mb-3 mt-8 text-xl font-bold text-white">Этапы разработки</h2>
      <ol className="space-y-2">{p.steps.map((s, i) => <li key={i} className="card flex gap-3 p-3 text-sm text-slate-200"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 text-xs font-bold text-white">{i + 1}</span>{s}</li>)}</ol>

      <h2 className="mb-3 mt-8 text-xl font-bold text-white">Пример кода</h2>
      <CodeBlock code={p.code.code} title={p.code.title} />
      <button className="btn btn-ghost btn-sm mt-3" onClick={() => { sessionStorage.setItem("luaulab:sandbox", p.code.code); router.push("/practice?mode=sandbox"); }}><Terminal size={14} />Открыть в песочнице</button>
      <p className="mt-2 text-xs text-slate-500">Код рассчитан на Roblox Studio. В браузерной песочнице работает только то, что поддерживает настоящий Luau; для API Roblox включите «Симуляцию Roblox API».</p>

      <h2 className="mb-3 mt-8 text-xl font-bold text-white">Проверочные задания</h2>
      <ul className="space-y-2">{p.checklist.map((c, i) => <li key={c}><label className="card flex cursor-pointer items-center gap-3 p-3 text-sm text-slate-200"><input type="checkbox" className="h-4 w-4 accent-violet-500" checked={checked[i] || done} onChange={() => setChecked((a) => a.map((v, k) => (k === i ? !v : v)))} />{c}</label></li>)}</ul>

      <h2 className="mb-3 mt-8 text-xl font-bold text-white">Финальный результат</h2>
      <p className="text-slate-300">{p.result}</p>

      <div className="relative mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
        {burst > 0 && <Confetti key={burst} />}
        {done ? <div className="flex items-center justify-center gap-2 font-bold text-emerald-300"><CheckCircle2 />Проект засчитан (+150 XP)</div> : <button className="btn btn-primary" disabled={!all} onClick={() => { toggleProject(p.id, p.title); setBurst((b) => b + 1); }}>Завершить проект · +150 XP</button>}
        {!done && !all && <p className="mt-2 text-xs text-slate-500">Отметьте все пункты проверки, чтобы завершить проект.</p>}
        {done && <button className="btn btn-ghost btn-sm mt-3" onClick={() => toggleProject(p.id, p.title)}>Снять отметку</button>}
      </div>
    </div>
  );
}
