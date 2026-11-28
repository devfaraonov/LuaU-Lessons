import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { ContinueBanner, ModuleCard } from "@/components/learn/Learn";
import { ALL_LESSONS, LEVELS, MODULES, lessonsOf } from "@/data/course";
import Icon from "@/components/Icon";

export const metadata: Metadata = { title: "Обучение" };

export default function LearnPage() {
  const first = ALL_LESSONS[0];
  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <Reveal>
        <h1 className="text-4xl font-extrabold text-white">Программа обучения</h1>
        <p className="mt-2 max-w-3xl text-slate-400">25 модулей от «что такое Luau» до продвинутой архитектуры. Каждый урок: зачем → объяснение → синтаксис → примеры с разбором → ошибки → советы → практика → тест. Темы, которых нет отдельным уроком, закрыты справочником «Документация» и «Справочник API» — они генерируются из официальных данных.</p>
      </Reveal>
      <div className="mt-6"><ContinueBanner firstHref={`/learn/${first.module}/${first.slug}`} firstTitle={first.title} /></div>
      {LEVELS.map((lv) => (
        <section key={lv.id} className="mt-12">
          <Reveal className="mb-5 flex items-center gap-4">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${lv.color} text-white shadow-lg`}><Icon name={lv.icon} size={24} /></span>
            <div><div className="text-xs font-bold uppercase tracking-wider text-slate-500">Уровень {lv.id}</div><h2 className="text-2xl font-bold text-white">{lv.title}</h2><p className="text-sm text-slate-400">{lv.desc}</p></div>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lv.modules.map((id, i) => {
              const m = MODULES.find((x) => x.id === id)!;
              return <Reveal key={id} delay={(i % 3) * 0.06}><ModuleCard m={m} count={lessonsOf(id).length} /></Reveal>;
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
