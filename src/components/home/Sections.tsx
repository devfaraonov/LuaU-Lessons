"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Clock, Quote } from "lucide-react";
import Reveal, { SectionTitle } from "@/components/Reveal";
import Icon from "@/components/Icon";
import CodeBlock from "@/components/CodeBlock";
import { FAQ } from "@/data/misc";

export type LevelInfo = { id: number; title: string; desc: string; color: string; icon: string; modules: { id: string; title: string; lessons: number }[]; topics: string[]; lessons: number };
export type Stats = { modules: number; lessons: number; tasks: number; projects: number; entries: number; classes: number; members: number; enums: number; studio: string; date: string };
export type Popular = { href: string; title: string; module: string; minutes: number; summary: string };

export function Stats({ s }: { s: Stats }) {
  const items = [
    [s.modules, "модулей курса"], [s.lessons, "подробных уроков"], [s.tasks, "практических заданий"], [s.projects, "проектов"],
    [s.classes, "классов Roblox API"], [s.members, "методов, свойств и событий"], [s.enums, "перечислений Enum"], [s.entries, "записей в поиске"],
  ] as const;
  return (
    <section className="mx-auto max-w-7xl px-5 py-10">
      <Reveal className="glass grid grid-cols-2 gap-6 p-6 md:grid-cols-4">
        {items.map(([n, l], i) => (
          <motion.div key={l} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="text-center">
            <div className="grad-text text-3xl font-extrabold md:text-4xl">{n.toLocaleString("ru-RU")}</div>
            <div className="mt-1 text-sm text-slate-400">{l}</div>
          </motion.div>
        ))}
      </Reveal>
      <p className="mt-3 text-center text-xs text-slate-500">Цифры — реальный размер содержимого этой платформы (считается из данных, а не выдуман). Справочник собран из API Dump Roblox, версия Studio {s.studio}, обновлён {s.date}.</p>
    </section>
  );
}

export function WhyLuau() {
  const cards = [
    ["Что такое Luau", "Быстрый, безопасный, постепенно типизируемый язык, развившийся из Lua 5.1. На нём написаны скрипты всех игр Roblox."],
    ["Где используется", "Roblox Studio: игровая логика, интерфейсы, сетевые системы, инструменты и плагины. Язык также открыт и встраивается в другие проекты."],
    ["Почему важен", "Любая механика Roblox — от двери до экономики — это скрипты. Знание Luau превращает идею в работающую игру."],
    ["Что можно создавать", "Мини-игры, RPG, tycoon, симуляторы, обби, инструменты для других разработчиков и собственные игровые фреймворки."],
    ["Какие возможности открывает", "Портфолио реальных систем, командная разработка, монетизация игр и понимание основ программирования для других языков."],
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-14">
      <SectionTitle eyebrow="Почему Luau?" title="Язык, на котором создаются миры Roblox" sub="Коротко о том, что нужно знать до первой строки кода." />
      <div className="grid gap-5 lg:grid-cols-3">
        {cards.map(([t, d], i) => (
          <Reveal key={t} delay={i * 0.06} className="card card-hover p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/30 to-cyan-400/20 text-lg font-bold text-cyan-200">{i + 1}</div>
            <h3 className="mb-2 text-lg font-bold text-white">{t}</h3>
            <p className="text-sm leading-relaxed text-slate-400">{d}</p>
          </Reveal>
        ))}
        <Reveal delay={0.3} className="card p-6">
          <h3 className="mb-3 text-lg font-bold text-white">Чем Luau отличается от Lua</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            {["Система типов и анализатор (--!strict)", "continue, +=, if-выражения, интерполяция строк", "Собственная быстрая VM и компилятор", "Песочница: нет io и os.execute", "Расширенные библиотеки: buffer, bit32, table.clone"].map((x) => (
              <li key={x} className="flex gap-2"><span className="text-cyan-300">▸</span>{x}</li>
            ))}
          </ul>
        </Reveal>
      </div>
      <Reveal className="mt-6 grid items-center gap-5 lg:grid-cols-2">
        <CodeBlock title="Luau — приятнее Lua" code={'local lives = 3\nfor i = 1, 5 do\n    if i == 3 then continue end\n    lives -= 1\n    print(`step {i}, lives: {lives}`)\nend'} />
        <div className="card p-5 text-sm leading-relaxed text-slate-300">
          <div className="mb-2 font-bold text-white">Три слоя, которые мы всегда разделяем</div>
          <div className="space-y-2">
            <div><span className="chip">Язык Luau</span> — синтаксис, типы, операторы.</div>
            <div><span className="chip chip-cyan">Стандартные библиотеки</span> — math, string, table, coroutine, utf8, bit32, os, buffer.</div>
            <div><span className="chip chip-amber">API Roblox</span> — Instance, сервисы, события, Vector3, task.</div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function LearningPath({ levels }: { levels: LevelInfo[] }) {
  const [i, setI] = useState(0);
  const L = levels[i];
  return (
    <section className="mx-auto max-w-7xl px-5 py-14">
      <SectionTitle eyebrow="Твой путь обучения" title="Пять уровней от нуля до эксперта" sub="Нажмите на уровень, чтобы увидеть темы и количество уроков." />
      <div className="relative mb-8 hidden md:block">
        <svg className="absolute left-0 top-1/2 h-2 w-full -translate-y-1/2" preserveAspectRatio="none" viewBox="0 0 100 2" aria-hidden>
          <line x1="2" y1="1" x2="98" y2="1" stroke="rgba(139,160,255,.25)" strokeWidth=".5" />
          <line x1="2" y1="1" x2="98" y2="1" stroke="url(#pg)" strokeWidth=".5" strokeDasharray="2 2" style={{ animation: "dash 3s linear infinite" }} />
          <defs><linearGradient id="pg"><stop stopColor="#8b5cf6" /><stop offset="1" stopColor="#22d3ee" /></linearGradient></defs>
        </svg>
        <div className="relative grid grid-cols-5">
          {levels.map((l, k) => (
            <button key={l.id} onClick={() => setI(k)} aria-pressed={i === k} className="group flex flex-col items-center gap-2">
              <motion.span whileHover={{ scale: 1.1 }} className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${l.color} text-white shadow-lg ${i === k ? "ring-4 ring-white/20" : "opacity-70"}`}><Icon name={l.icon} size={26} /></motion.span>
              <span className={`text-xs font-semibold ${i === k ? "text-white" : "text-slate-400"}`}>{l.title}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mb-6 flex gap-2 overflow-x-auto md:hidden">
        {levels.map((l, k) => <button key={l.id} onClick={() => setI(k)} className={`btn btn-sm ${i === k ? "btn-primary" : "btn-ghost"}`}>{l.id}. {l.title}</button>)}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={L.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="card grid gap-6 overflow-hidden p-6 lg:grid-cols-[260px_1fr]">
          <div className={`relative flex min-h-[200px] items-center justify-center rounded-2xl bg-gradient-to-br ${L.color}`}>
            <div className="absolute inset-0 opacity-30 grid-bg" />
            <Icon name={L.icon} size={84} className="relative text-white drop-shadow-xl animate-float" />
            <span className="absolute bottom-3 left-3 rounded-lg bg-black/40 px-2 py-1 text-xs font-semibold text-white">Уровень {L.id}</span>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-white">{L.title}</h3>
            <p className="mt-1 text-slate-400">{L.desc}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="chip chip-green">{L.lessons} уроков в программе</span><span className="chip">{L.modules.length} модулей</span></div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {L.modules.map((m) => (
                <Link key={m.id} href={`/learn/${m.id}`} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:border-violet-400/50 hover:bg-violet-500/10">
                  <span>{m.title}</span><span className="text-xs text-slate-500">{m.lessons} ур.</span>
                </Link>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">{L.topics.slice(0, 14).map((t) => <span key={t} className="chip chip-gray">{t}</span>)}</div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

const BUILD = [
  ["Системы инвентаря", "Backpack", "from-sky-400 to-indigo-500", "inventory"], ["Магазины и валюты", "ShoppingCart", "from-fuchsia-400 to-purple-500", "shop"],
  ["Уровни и опыт", "TrendingUp", "from-lime-400 to-green-500", "levels"], ["Боевые системы", "Swords", "from-red-500 to-orange-500", "combat"],
  ["Интерфейсы", "LayoutDashboard", "from-blue-400 to-violet-500", "main-menu"], ["NPC и AI", "Bot", "from-slate-400 to-blue-500", "npc-ai"],
  ["Сохранение данных", "Save", "from-amber-400 to-yellow-300", "save-data"], ["Мультиплеер", "ArrowLeftRight", "from-violet-400 to-purple-600", "minigame"],
  ["Сложные системы", "Boxes", "from-cyan-400 to-violet-600", "final-framework"],
] as const;

export function Build() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-14">
      <SectionTitle eyebrow="Что ты сможешь создавать" title="Реальные игровые системы" sub="Каждая карточка ведёт к практическому проекту с этапами и кодом." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {BUILD.map(([t, icon, color, id], i) => (
          <Reveal key={t} delay={(i % 3) * 0.07}>
            <Link href={`/projects/${id}`} className="card card-hover group block overflow-hidden">
              <div className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${color}`}>
                <div className="grid-bg absolute inset-0 opacity-40" />
                <motion.div whileHover={{ rotate: 8, scale: 1.12 }}><Icon name={icon} size={52} className="relative text-white drop-shadow-lg" /></motion.div>
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/20 blur-2xl" />
              </div>
              <div className="flex items-center justify-between p-4"><span className="font-semibold text-white">{t}</span><ArrowRight size={16} className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-cyan-300" /></div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Popular({ items }: { items: Popular[] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-14">
      <SectionTitle eyebrow="Популярные уроки" title="С чего начать" sub="Подборка уроков, которые стоит пройти в первую очередь." />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((l, i) => (
          <Reveal key={l.href} delay={(i % 3) * 0.07}>
            <Link href={l.href} className="card card-hover block h-full p-5">
              <div className="mb-2 flex items-center justify-between text-xs"><span className="chip">{l.module}</span><span className="flex items-center gap-1 text-slate-500"><Clock size={12} />{l.minutes} мин</span></div>
              <h3 className="font-bold text-white">{l.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{l.summary}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function DocsUpdates({ s }: { s: Stats }) {
  const rows = [
    ["Источник данных", "Roblox API Dump + creator-docs (официальные репозитории)"],
    ["Версия Studio в дампе", s.studio],
    ["Каталог собран", s.date],
    ["Классов / Enum / типов данных", `${s.classes} / ${s.enums} / 49`],
    ["Как обновить", "node scripts/build-api-catalog.mjs — страницы пересоберутся сами"],
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-10">
      <SectionTitle eyebrow="Документация" title="Актуальность справочника" sub="Справочник строится автоматически из официальных источников, а не пишется вручную." />
      <Reveal className="card mx-auto max-w-3xl divide-y divide-white/5">
        {rows.map(([a, b]) => <div key={a} className="flex flex-col gap-1 p-4 sm:flex-row sm:justify-between"><span className="text-sm text-slate-400">{a}</span><span className="font-mono text-sm text-slate-200">{b}</span></div>)}
        <div className="p-4 text-center"><Link href="/docs" className="btn btn-ghost btn-sm">Открыть документацию <ArrowRight size={14} /></Link></div>
      </Reveal>
    </section>
  );
}

export function Showcase() {
  const items = [
    ["Obby с чекпоинтами", "Демо-пример", "Checkpoint-система на Touched и атрибутах, сохранение стадии в DataStore.", "from-violet-500 to-blue-500"],
    ["Питомцы-компаньоны", "Демо-пример", "Модуль Pets с интерполяцией движения и шансами выпадения.", "from-pink-400 to-orange-400"],
    ["Магазин оружия", "Демо-пример", "Клиент просит, сервер проверяет цену и баланс — без доверия клиенту.", "from-emerald-400 to-cyan-500"],
  ];
  const quotes = [
    ["Раньше «замыкания» были для меня магией. Здесь я увидел их на счётчике и понял за десять минут.", "Алекс, 15 лет (вымышленная история)"],
    ["Редактор прямо в браузере экономит кучу времени: не нужно открывать Studio ради простого цикла.", "Мария (вымышленная история)"],
    ["Справочник API — лучшее: ищу Players.PlayerAdded и сразу вижу аргументы и пример.", "Денис (вымышленная история)"],
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-14">
      <SectionTitle eyebrow="Примеры проектов" title="Что получается у учеников" sub="Демонстрационные примеры. Это иллюстрации возможных работ, а не реальные проекты пользователей." />
      <div className="grid gap-5 md:grid-cols-3">
        {items.map(([t, tag, d, c], i) => (
          <Reveal key={t} delay={i * 0.08} className="card card-hover overflow-hidden">
            <div className={`h-24 bg-gradient-to-br ${c} opacity-90`} />
            <div className="p-5"><span className="chip chip-amber mb-2">{tag}</span><h3 className="font-bold text-white">{t}</h3><p className="mt-1 text-sm text-slate-400">{d}</p></div>
          </Reveal>
        ))}
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {quotes.map(([q, a], i) => (
          <Reveal key={a} delay={i * 0.08} className="glass p-5">
            <Quote size={22} className="mb-2 text-violet-400" /><p className="text-sm italic text-slate-300">{q}</p><p className="mt-3 text-xs text-slate-500">{a}</p>
          </Reveal>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-slate-500">Отзывы выше — демонстрационные истории успеха, они вымышлены и приведены для иллюстрации интерфейса.</p>
    </section>
  );
}

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="mx-auto max-w-3xl px-5 py-14">
      <SectionTitle eyebrow="FAQ" title="Частые вопросы" />
      <div className="space-y-3">
        {FAQ.slice(0, 6).map((f, i) => (
          <div key={f.q} className="card overflow-hidden">
            <button className="flex w-full items-center justify-between gap-3 p-4 text-left font-semibold text-white" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              {f.q}<ChevronDown size={18} className={`shrink-0 transition ${open === i ? "rotate-180 text-cyan-300" : "text-slate-500"}`} />
            </button>
            <AnimatePresence initial={false}>
              {open === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><p className="px-4 pb-4 text-sm leading-relaxed text-slate-400">{f.a}</p></motion.div>}
            </AnimatePresence>
          </div>
        ))}
      </div>
      <div className="mt-4 text-center"><Link href="/faq" className="text-sm text-cyan-300 hover:underline">Все вопросы →</Link></div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <Reveal className="grad-border glass relative overflow-hidden p-10 text-center md:p-16">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-violet-600/30 blur-3xl" /><div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-cyan-500/30 blur-3xl" />
        <h2 className="relative text-3xl font-extrabold text-white md:text-5xl">Готов написать <span className="grad-text">первый скрипт?</span></h2>
        <p className="relative mx-auto mt-4 max-w-xl text-slate-300">Первый урок займёт 12 минут. Регистрация не нужна — прогресс сохраняется в браузере.</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/learn/intro/what-is-luau" className="btn btn-primary text-base">Начать обучение <ArrowRight size={16} /></Link>
          <Link href="/practice" className="btn btn-ghost text-base">Открыть редактор</Link>
        </div>
      </Reveal>
    </section>
  );
}
