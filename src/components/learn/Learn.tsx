"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Check, CheckCircle2, Circle, Clock, Lightbulb, PlayCircle, Terminal, TriangleAlert, XCircle } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import Confetti from "@/components/Confetti";
import Icon from "@/components/Icon";
import { useProgress } from "@/components/ProgressProvider";
import type { Lesson } from "@/data/lessons/types";

export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith("`") ? <code key={i} className="inline-code">{p.slice(1, -1)}</code> : <span key={i}>{p}</span>))}
    </>
  );
}

export function ModuleBar({ moduleId, className = "" }: { moduleId: string; className?: string }) {
  const { state, course, ready } = useProgress();
  const ids = course.modules.find((m) => m.id === moduleId)?.lessons ?? [];
  const done = ready ? ids.filter((l) => state.completed.includes(l)).length : 0;
  const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
  return (
    <div className={className}>
      <div className="mb-1 flex justify-between text-xs text-slate-400"><span>{done} из {ids.length} уроков</span><span>{pct}%</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} /></div>
    </div>
  );
}

export function ModuleCard({ m, count }: { m: { id: string; n: number; title: string; summary: string; icon: string; color: string }; count: number }) {
  return (
    <Link href={`/learn/${m.id}`} className="card card-hover group relative block overflow-hidden p-5">
      <div className={`absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${m.color} opacity-20 blur-2xl transition group-hover:opacity-40`} />
      <div className="mb-3 flex items-center gap-3">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${m.color} text-white shadow-lg`}><Icon name={m.icon} size={22} /></span>
        <div><div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Модуль {m.n}</div><h3 className="font-bold leading-tight text-white">{m.title}</h3></div>
      </div>
      <p className="mb-4 line-clamp-2 text-sm text-slate-400">{m.summary}</p>
      <div className="mb-2 text-xs text-slate-500">{count} {count === 1 ? "урок" : count < 5 ? "урока" : "уроков"} в курсе</div>
      <ModuleBar moduleId={m.id} />
    </Link>
  );
}

export function ContinueBanner({ firstHref, firstTitle }: { firstHref: string; firstTitle: string }) {
  const { state, ready } = useProgress();
  const href = ready && state.last ? state.last.href : firstHref;
  const title = ready && state.last ? state.last.title : firstTitle;
  const started = ready && !!state.last;
  return (
    <div className="glass grad-border flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
      <div><div className="text-xs font-bold uppercase tracking-wider text-cyan-300">{started ? "Продолжить с того же места" : "Начните отсюда"}</div><div className="mt-1 text-lg font-bold text-white">{title}</div></div>
      <Link href={href} className="btn btn-primary"><PlayCircle size={18} /> {started ? "Продолжить" : "Начать"}</Link>
    </div>
  );
}

export function LessonRow({ id, href, title, summary, minutes, index }: { id: string; href: string; title: string; summary: string; minutes: number; index: number }) {
  const { state, ready } = useProgress();
  const done = ready && state.completed.includes(id);
  return (
    <Link href={href} className="card card-hover flex items-start gap-4 p-4">
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-emerald-500/20 text-emerald-300" : "bg-white/5 text-slate-400"}`}>{done ? <Check size={16} /> : index}</span>
      <div className="min-w-0 flex-1"><div className="font-semibold text-white">{title}</div><div className="text-sm text-slate-400">{summary}</div></div>
      <span className="flex shrink-0 items-center gap-1 text-xs text-slate-500"><Clock size={12} />{minutes} мин</span>
    </Link>
  );
}

function Quiz({ lessonId, title, quiz }: { lessonId: string; title: string; quiz: Lesson["quiz"] }) {
  const { recordQuiz } = useProgress();
  const [ans, setAns] = useState<(number | null)[]>(() => quiz.map(() => null));
  const [reported, setReported] = useState(false);
  const answered = ans.filter((a) => a !== null).length;
  const correct = ans.filter((a, i) => a === quiz[i].answer).length;
  useEffect(() => {
    if (answered === quiz.length && !reported) {
      setReported(true);
      recordQuiz(lessonId, title, correct, quiz.length);
    }
  }, [answered, quiz.length, reported, recordQuiz, lessonId, title, correct]);
  return (
    <div className="space-y-5">
      {quiz.map((q, qi) => (
        <div key={qi} className="card p-5">
          <div className="mb-3 font-semibold text-white">{qi + 1}. {q.q}</div>
          <div className="grid gap-2">
            {q.options.map((o, oi) => {
              const chosen = ans[qi] === oi;
              const isRight = oi === q.answer;
              const show = ans[qi] !== null;
              return (
                <motion.button key={oi} disabled={show} animate={chosen && !isRight ? { x: [0, -6, 6, -4, 4, 0] } : chosen && isRight ? { scale: [1, 1.03, 1] } : {}} onClick={() => setAns((a) => a.map((v, i) => (i === qi ? oi : v)))} className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition ${show ? (isRight ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-100" : chosen ? "border-red-400/60 bg-red-500/15 text-red-100" : "border-white/5 text-slate-500") : "border-white/10 bg-white/5 text-slate-200 hover:border-violet-400/50 hover:bg-violet-500/10"}`}>
                  <span>{o}</span>{show && isRight && <CheckCircle2 size={18} className="text-emerald-400" />}{show && chosen && !isRight && <XCircle size={18} className="text-red-400" />}
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence>{ans[qi] !== null && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className={`mt-3 text-sm ${ans[qi] === q.answer ? "text-emerald-300" : "text-amber-300"}`}>{ans[qi] === q.answer ? "Верно! " : "Неверно. "}{q.explain}</motion.p>}</AnimatePresence>
        </div>
      ))}
      {answered === quiz.length && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass flex items-center justify-between p-4">
          <span className="font-semibold text-white">Результат: {correct} из {quiz.length}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => { setAns(quiz.map(() => null)); setReported(false); }}>Пройти ещё раз</button>
        </motion.div>
      )}
    </div>
  );
}

type Rel = { href: string; label: string; kind: string };

export function LessonView({ lesson, moduleTitle, id, prev, next, related, hasTask, taskTitle }: { lesson: Lesson; moduleTitle: string; id: string; prev: { href: string; title: string } | null; next: { href: string; title: string } | null; related: Rel[]; hasTask: boolean; taskTitle: string }) {
  const { state, ready, completeLesson, toggleSaved, setLast, recordTask } = useProgress();
  const manualDone = ready && !!state.tasks[`manual:${id}`]?.done;
  const router = useRouter();
  const href = `/learn/${lesson.module}/${lesson.slug}`;
  const done = ready && state.completed.includes(id);
  const saved = ready && state.saved.includes(id);
  const [burst, setBurst] = useState(0);
  useEffect(() => { setLast(href, lesson.title); }, [href, lesson.title, setLast]);
  const toc = useMemo(() => [["why", "Зачем это нужно"], ["theory", "Объяснение"], ["syntax", "Синтаксис"], ["examples", "Примеры"], ["mistakes", "Частые ошибки"], ["tips", "Советы"], ["task", "Практика"], ["quiz", "Тест"], ["related", "Связанные темы"]], []);
  const tryIt = (code: string) => { sessionStorage.setItem("luaulab:sandbox", code); router.push("/practice?mode=sandbox"); };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 xl:grid-cols-[1fr_220px]">
      <article className="min-w-0">
        <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm text-slate-400" aria-label="Хлебные крошки">
          <Link href="/learn" className="hover:text-white">Обучение</Link>/<Link href={`/learn/${lesson.module}`} className="hover:text-white">{moduleTitle}</Link>
        </nav>
        <h1 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">{lesson.title}</h1>
        <p className="mt-2 text-lg text-slate-400">{lesson.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="chip chip-gray"><Clock size={12} />{lesson.minutes} мин</span>
          {done && <span className="chip chip-green"><Check size={12} />Пройден</span>}
          <button onClick={() => toggleSaved(id)} className="chip chip-cyan cursor-pointer" aria-pressed={saved}>{saved ? <BookmarkCheck size={12} /> : <Bookmark size={12} />}{saved ? "Сохранён" : "Сохранить статью"}</button>
        </div>

        <Section id="why" title="Зачем это нужно"><p className="prose-luau"><Rich text={lesson.why} /></p></Section>
        <Section id="theory" title="Объяснение простыми словами"><div className="prose-luau">{lesson.theory.map((p, i) => <p key={i}><Rich text={p} /></p>)}</div></Section>
        <Section id="syntax" title="Синтаксис"><CodeBlock code={lesson.syntax} title="syntax.luau" lineNumbers={false} /></Section>
        <Section id="examples" title="Примеры и разбор кода">
          <div className="space-y-6">
            {lesson.examples.map((ex, i) => (
              <div key={i}>
                <div className="mb-2 flex items-center justify-between gap-2"><h3 className="font-semibold text-white">Пример {i + 1}. {ex.title}</h3><button onClick={() => tryIt(ex.code)} className="btn btn-ghost btn-sm"><Terminal size={14} />Запустить</button></div>
                <CodeBlock code={ex.code} title={`example${i + 1}.luau`} />
                <ol className="mt-3 space-y-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
                  <li className="mb-1 text-xs font-bold uppercase tracking-wider text-cyan-300">Разбор</li>
                  {ex.notes.map((n, k) => <li key={k} className="flex gap-2"><span className="text-violet-400">{k + 1}.</span><span>{n}</span></li>)}
                </ol>
              </div>
            ))}
          </div>
        </Section>
        <Section id="mistakes" title="Частые ошибки новичков"><ul className="space-y-2">{lesson.mistakes.map((m, i) => <li key={i} className="flex gap-3 rounded-xl border border-red-400/20 bg-red-500/5 p-3 text-sm text-slate-300"><TriangleAlert size={16} className="mt-0.5 shrink-0 text-red-300" /><span><Rich text={m} /></span></li>)}</ul></Section>
        <Section id="tips" title="Полезные советы"><ul className="space-y-2">{lesson.tips.map((m, i) => <li key={i} className="flex gap-3 rounded-xl border border-amber-400/20 bg-amber-500/5 p-3 text-sm text-slate-300"><Lightbulb size={16} className="mt-0.5 shrink-0 text-amber-300" /><span><Rich text={m} /></span></li>)}</ul></Section>
        <Section id="task" title="Практическое задание">
          <div className="card p-5"><p className="text-slate-200"><Rich text={lesson.task.prompt} /></p>
            {hasTask ? <Link href={`/practice?task=${lesson.task.practice}`} className="btn btn-primary mt-4"><Terminal size={16} />Выполнить в редакторе: {taskTitle}</Link> : <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => tryIt("-- Ваше решение\n")} className="btn btn-ghost"><Terminal size={16} />Открыть песочницу</button><button disabled={manualDone} onClick={() => recordTask(`manual:${id}`, lesson.title, true)} className="btn btn-ghost"><Check size={16} />{manualDone ? "Выполнено (ручная проверка)" : "Отметить как выполненное (ручная проверка)"}</button></div>}
          </div>
        </Section>
        <Section id="quiz" title="Проверь понимание"><Quiz lessonId={id} title={lesson.title} quiz={lesson.quiz} /></Section>
        <Section id="related" title="Связанные темы и материалы"><div className="flex flex-wrap gap-2">{related.map((r) => <Link key={r.href} href={r.href} className={`chip ${r.kind === "learn" ? "chip-green" : "chip-cyan"} !px-3 !py-1.5 hover:brightness-125`}>{r.label}</Link>)}</div></Section>

        <div className="relative mt-10 flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
          {burst > 0 && <Confetti key={burst} />}
          {done ? <div className="flex items-center gap-2 text-lg font-bold text-emerald-300"><CheckCircle2 /> Урок пройден!</div> : <><div className="text-white">Разобрались? Заберите награду за урок.</div><button className="btn btn-primary" onClick={() => { completeLesson(id, lesson.title, href); setBurst((b) => b + 1); }}><Check size={18} />Завершить урок · +50 XP</button></>}
          <div className="mt-2 flex w-full flex-wrap justify-between gap-3">
            {prev ? <Link href={prev.href} className="btn btn-ghost btn-sm"><ArrowLeft size={14} />{prev.title}</Link> : <span />}
            {next ? <Link href={next.href} className="btn btn-ghost btn-sm">{next.title}<ArrowRight size={14} /></Link> : <Link href="/learn" className="btn btn-ghost btn-sm">К списку модулей <ArrowRight size={14} /></Link>}
          </div>
        </div>
      </article>
      <aside className="sticky top-6 hidden h-fit xl:block" aria-label="Содержание урока">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">На странице</div>
        <ul className="mt-3 space-y-2 border-l border-white/10 pl-4 text-sm">{toc.map(([a, t]) => <li key={a}><a href={`#${a}`} className="text-slate-400 transition hover:text-cyan-300">{t}</a></li>)}</ul>
      </aside>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <motion.section id={id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} className="mt-9 scroll-mt-20">
      <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-white"><Circle size={8} className="fill-cyan-300 text-cyan-300" />{title}</h2>
      {children}
    </motion.section>
  );
}
