import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import Reveal from "@/components/Reveal";
import { LessonRow, ModuleBar } from "@/components/learn/Learn";
import { MODULES, getModule, lessonId, lessonsOf } from "@/data/course";
import { TASKS } from "@/data/practice";
import { Terminal } from "lucide-react";

export function generateStaticParams() {
  return MODULES.map((m) => ({ module: m.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const m = getModule((await params).module);
  return { title: m ? `${m.n}. ${m.title}` : "Модуль" };
}

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const m = getModule((await params).module);
  if (!m) notFound();
  const lessons = lessonsOf(m.id);
  const tasks = TASKS.filter((t) => t.module === m.id);
  const idx = MODULES.indexOf(m);
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/learn" className="text-sm text-slate-400 hover:text-white">← Все модули</Link>
      <Reveal className="mt-4 flex items-start gap-5">
        <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${m.color} text-white shadow-xl`}><Icon name={m.icon} size={32} /></span>
        <div><div className="text-xs font-bold uppercase tracking-wider text-slate-500">Модуль {m.n} из {MODULES.length}</div><h1 className="text-3xl font-extrabold text-white md:text-4xl">{m.title}</h1><p className="mt-2 text-slate-400">{m.summary}</p></div>
      </Reveal>
      <ModuleBar moduleId={m.id} className="mt-6" />
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold text-white">Программа модуля</h2>
        <div className="flex flex-wrap gap-2">{m.topics.map((t) => <span key={t} className="chip chip-gray">{t}</span>)}</div>
        {m.ref && <div className="mt-4 flex flex-wrap gap-2">{m.ref.map((r) => <Link key={r.href} href={r.href} className="btn btn-ghost btn-sm">📚 {r.label}</Link>)}</div>}
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold text-white">Уроки</h2>
        <div className="space-y-3">{lessons.map((l, i) => <Reveal key={l.slug} delay={i * 0.04}><LessonRow id={lessonId(l)} href={`/learn/${l.module}/${l.slug}`} title={l.title} summary={l.summary} minutes={l.minutes} index={i + 1} /></Reveal>)}</div>
      </section>
      {tasks.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold text-white">Практика по модулю</h2>
          <div className="grid gap-3 sm:grid-cols-2">{tasks.map((t) => <Link key={t.id} href={`/practice?task=${t.id}`} className="card card-hover flex items-center gap-3 p-3 text-sm"><Terminal size={16} className="text-cyan-300" /><span className="flex-1 text-slate-200">{t.title}</span>{t.sim && <span className="chip chip-amber">симуляция</span>}</Link>)}</div>
        </section>
      )}
      <div className="mt-10 flex justify-between text-sm">
        {idx > 0 ? <Link href={`/learn/${MODULES[idx - 1].id}`} className="btn btn-ghost btn-sm">← {MODULES[idx - 1].title}</Link> : <span />}
        {idx < MODULES.length - 1 && <Link href={`/learn/${MODULES[idx + 1].id}`} className="btn btn-ghost btn-sm">{MODULES[idx + 1].title} →</Link>}
      </div>
    </div>
  );
}
