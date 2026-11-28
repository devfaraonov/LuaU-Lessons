"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CheckCircle2, Copy, Eraser, FlaskConical, Lightbulb, Play, RotateCcw, ShieldCheck, Terminal, XCircle, Eye, Cpu } from "lucide-react";
import { TASKS, getTask } from "@/data/practice";
import { checkTask, runCode, type Verdict } from "@/lib/checker";
import type { RunResult } from "@/lib/luau-runner";
import { useProgress } from "@/components/ProgressProvider";
import Confetti from "@/components/Confetti";
import CodeBlock from "@/components/CodeBlock";

const CodeEditor = dynamic(() => import("./CodeEditor"), { ssr: false, loading: () => <div className="skeleton h-[360px]" /> });
const MODULE_NAMES: Record<string, string> = { intro: "Знакомство", syntax: "Синтаксис", types: "Типы", conditions: "Условия", loops: "Циклы", functions: "Функции", tables: "Таблицы", strings: "Строки", stdlib: "Библиотеки", scope: "Область видимости", modules: "Модули", metatables: "Метатаблицы", typing: "Типизация", async: "Асинхронность", objects: "Объекты Roblox", services: "Сервисы", events: "События", clientserver: "Клиент-сервер", gui: "GUI", players: "Игроки", physics: "Физика", data: "Данные", systems: "Системы", advanced: "Продвинутое" };
const STARS = ["", "Легко", "Средне", "Сложно"];
const SANDBOX_DEFAULT = '-- Песочница: пишите любой код Luau и нажимайте «Запустить»\nlocal name = "Luau"\nprint("Hello, " .. name .. "!")\n\nfor i = 1, 3 do\n    print("Строка", i)\nend\n';

export default function PracticeApp() {
  const sp = useSearchParams();
  const router = useRouter();
  const { state, recordTask, ready } = useProgress();
  const taskId = sp.get("task");
  const sandbox = sp.get("mode") === "sandbox" || !taskId;
  const task = taskId ? getTask(taskId) : undefined;
  const [code, setCode] = useState("");
  const [sim, setSim] = useState(false);
  const [run, setRun] = useState<RunResult | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);
  const [solution, setSolution] = useState(false);
  const [burst, setBurst] = useState(0);
  const [mod, setMod] = useState("");
  const [diff, setDiff] = useState(0);
  const [copied, setCopied] = useState(false);

  const key = task && !sandbox ? `luaulab:code:${task.id}` : "luaulab:code:sandbox";
  useEffect(() => {
    let initial = task && !sandbox ? task.starter : SANDBOX_DEFAULT;
    if (sandbox) {
      const pending = sessionStorage.getItem("luaulab:sandbox");
      if (pending) { initial = pending; sessionStorage.removeItem("luaulab:sandbox"); }
      else initial = localStorage.getItem(key) ?? initial;
    } else initial = localStorage.getItem(key) ?? initial;
    setCode(initial);
    setRun(null); setVerdict(null); setHint(false); setSolution(false);
    setSim(!!task?.sim);
  }, [key, task, sandbox]);
  useEffect(() => { if (code) localStorage.setItem(key, code); }, [code, key]);

  const doRun = useCallback(async () => {
    setBusy(true); setVerdict(null);
    const needSim = sim || (sandbox && /\b(game|workspace|Instance|Vector3|Color3|Enum|script|TweenInfo|CFrame|UDim2)\b/.test(code));
    if (needSim && !sim) setSim(true);
    setRun(await runCode(code, needSim));
    setBusy(false);
  }, [code, sim, sandbox]);

  const doCheck = useCallback(async () => {
    if (!task) return;
    setBusy(true);
    const v = await checkTask(task, code);
    setRun(v.run); setVerdict(v);
    recordTask(task.id, task.title, v.passed);
    if (v.passed) setBurst((b) => b + 1);
    setBusy(false);
  }, [task, code, recordTask]);

  const filtered = useMemo(() => TASKS.filter((t) => (!mod || t.module === mod) && (!diff || t.difficulty === diff)), [mod, diff]);
  const solved = (id: string) => ready && !!state.tasks[id]?.done;
  const mods = useMemo(() => Array.from(new Set(TASKS.map((t) => t.module))), []);
  const open = (id: string | null) => router.replace(id ? `/practice?task=${id}` : "/practice?mode=sandbox", { scroll: false });
  const solvedCount = ready ? TASKS.filter((t) => state.tasks[t.id]?.done).length : 0;

  return (
    <div className="mx-auto grid max-w-[1400px] gap-5 px-4 py-6 lg:grid-cols-[300px_1fr]">
      <aside className="lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:overflow-y-auto">
        <div className="glass p-4">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-bold text-white">Задания</h2><span className="chip chip-green">{solvedCount}/{TASKS.length}</span></div>
          <button onClick={() => open(null)} className={`btn btn-sm mb-3 w-full ${sandbox ? "btn-primary" : "btn-ghost"}`}><FlaskConical size={14} />Песочница</button>
          <div className="mb-3 grid grid-cols-2 gap-2">
            <select className="input !py-1.5 text-xs" aria-label="Модуль" value={mod} onChange={(e) => setMod(e.target.value)}><option value="">Все модули</option>{mods.map((m) => <option key={m} value={m}>{MODULE_NAMES[m] ?? m}</option>)}</select>
            <select className="input !py-1.5 text-xs" aria-label="Сложность" value={diff} onChange={(e) => setDiff(Number(e.target.value))}><option value={0}>Любая</option><option value={1}>Легко</option><option value={2}>Средне</option><option value={3}>Сложно</option></select>
          </div>
          <ul className="max-h-[50vh] space-y-1 overflow-y-auto lg:max-h-none">
            {filtered.map((t) => (
              <li key={t.id}><button onClick={() => open(t.id)} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${task?.id === t.id && !sandbox ? "bg-violet-500/20 text-white ring-1 ring-violet-400/40" : "text-slate-300 hover:bg-white/5"}`}>
                {solved(t.id) ? <CheckCircle2 size={15} className="shrink-0 text-emerald-400" /> : <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-600" />}
                <span className="flex-1 truncate">{t.title}</span><span className="text-[10px] text-slate-500">{"★".repeat(t.difficulty)}</span>
              </button></li>
            ))}
            {!filtered.length && <li className="p-3 text-sm text-slate-500">Нет заданий по фильтру</li>}
          </ul>
        </div>
      </aside>

      <section className="min-w-0">
        {sandbox || !task ? (
          <div className="mb-4"><h1 className="text-2xl font-extrabold text-white">Песочница Luau</h1><p className="text-sm text-slate-400">Свободный режим: пишите и запускайте любой код. Ctrl+Enter — запуск.</p></div>
        ) : (
          <div className="mb-4">
            <div className="mb-1 flex flex-wrap items-center gap-2"><span className="chip">{MODULE_NAMES[task.module]}</span><span className="chip chip-gray">{STARS[task.difficulty]}</span>{solved(task.id) && <span className="chip chip-green"><Check size={12} />Решено</span>}</div>
            <h1 className="text-2xl font-extrabold text-white">{task.title}</h1>
            <p className="mt-2 text-slate-300">{task.prompt}</p>
          </div>
        )}
        <div className={`mb-3 flex flex-wrap items-center gap-3 rounded-xl border p-3 text-xs ${sim ? "border-amber-400/30 bg-amber-500/10 text-amber-100" : "border-emerald-400/20 bg-emerald-500/5 text-emerald-100"}`}>
          <Cpu size={16} className="shrink-0" />
          <span className="flex-1">{sim ? <><b>Учебная симуляция Roblox.</b> Код выполняется настоящим Luau (WASM), но объекты Instance, game, workspace, сервисы, Vector3 и события — упрощённые заглушки, написанные на Luau. Это не Roblox Studio.</> : <><b>Настоящий Luau (WebAssembly)</b> в изолированном Web Worker. API Roblox (game, Instance) здесь недоступно, но библиотека task и print/warn эмулируются.</>}</span>
          {sandbox && <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={sim} onChange={(e) => setSim(e.target.checked)} />Симуляция Roblox API</label>}
        </div>

        <CodeEditor value={code} onChange={setCode} onRun={doRun} />

        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn btn-primary" disabled={busy} onClick={doRun}><Play size={16} />{busy ? "Выполняется…" : "Запустить"}</button>
          {task && !sandbox && <button className="btn btn-ghost" disabled={busy} onClick={doCheck}><ShieldCheck size={16} />Проверить задание</button>}
          <button className="btn btn-ghost btn-sm" onClick={() => setCode(task && !sandbox ? task.starter : SANDBOX_DEFAULT)}><RotateCcw size={14} />Сбросить</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setCode("")}><Eraser size={14} />Очистить</button>
          <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1200); })}><Copy size={14} />{copied ? "Скопировано" : "Копировать"}</button>
          {task && !sandbox && <><button className="btn btn-ghost btn-sm" onClick={() => setHint((h) => !h)}><Lightbulb size={14} />Подсказка</button><button className="btn btn-ghost btn-sm" onClick={() => setSolution((h) => !h)}><Eye size={14} />Решение</button></>}
        </div>

        <AnimatePresence>
          {hint && task && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-3 overflow-hidden"><div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-sm text-amber-100"><Lightbulb size={14} className="mr-1 inline" /><b>Подсказка:</b> {task.hint}</div></motion.div>}
        </AnimatePresence>

        <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#060a15]" aria-live="polite">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0b1122] px-3 py-1.5 text-xs text-slate-400"><span className="flex items-center gap-1.5"><Terminal size={13} />Output</span>{run && <span>{run.timeout ? "прервано по таймауту" : `${run.ms} мс`}</span>}</div>
          <div className="code max-h-72 min-h-[7rem] overflow-auto p-3 text-[13px]">
            {!run && <span className="text-slate-600">Нажмите «Запустить», чтобы увидеть вывод…</span>}
            {run?.out.filter((o) => o.k !== "mark").map((o, i) => <div key={i} className={o.k === "error" ? "text-red-400" : o.k === "warn" ? "text-amber-300" : "text-slate-200"}>{o.k === "error" ? "✖ " : o.k === "warn" ? "⚠ " : ""}{o.t}</div>)}
            {run?.err && !run.out.some((o) => o.k === "error") && <div className="text-red-400">✖ {run.err}</div>}
            {run && !run.err && !run.out.length && <span className="text-slate-500">(программа ничего не вывела)</span>}
          </div>
        </div>

        <AnimatePresence>
          {verdict && task && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`relative mt-4 rounded-xl border p-5 ${verdict.passed ? "border-emerald-400/40 bg-emerald-500/10" : "border-red-400/30 bg-red-500/10"}`}>
              {burst > 0 && verdict.passed && <Confetti key={burst} />}
              <div className="flex items-center gap-2 text-lg font-bold">{verdict.passed ? <><CheckCircle2 className="text-emerald-400" /><span className="text-emerald-300">Правильно! +30 XP (за первое решение)</span></> : <><XCircle className="text-red-400" /><span className="text-red-300">Пока неверно</span></>}</div>
              <ul className="mt-3 space-y-2 text-sm">
                {verdict.checks.map((c, i) => <li key={i} className="flex gap-2">{c.ok ? <Check size={16} className="mt-0.5 shrink-0 text-emerald-400" /> : <XCircle size={16} className="mt-0.5 shrink-0 text-red-400" />}<div><div className={c.ok ? "text-slate-300" : "font-semibold text-white"}>{c.label}</div>{c.detail && <pre className="code mt-1 whitespace-pre-wrap rounded-lg bg-black/30 p-2 text-xs text-slate-300">{c.detail}</pre>}</div></li>)}
              </ul>
              {!verdict.passed && <div className="mt-4 space-y-2 text-sm text-slate-300"><div><b className="text-amber-300">Подсказка:</b> {task.hint}</div>{task.mistake && <div><b className="text-amber-300">Разбор типичной ошибки:</b> {task.mistake}</div>}</div>}
              {verdict.passed && <div className="mt-4 text-sm text-slate-300"><b className="text-emerald-300">Разбор:</b> {task.explain}</div>}
              {verdict.passed && <div className="mt-4"><button className="btn btn-primary btn-sm" onClick={() => { const i = TASKS.findIndex((t) => t.id === task.id); const n = TASKS[i + 1]; open(n ? n.id : null); }}>Следующее задание →</button></div>}
            </motion.div>
          )}
        </AnimatePresence>

        {solution && task && <div className="mt-4"><div className="mb-2 text-sm font-semibold text-white">Эталонное решение</div><CodeBlock code={task.solution} title="solution.luau" /><p className="mt-2 text-sm text-slate-300"><b className="text-cyan-300">Объяснение:</b> {task.explain}</p></div>}
        <p className="mt-6 text-xs text-slate-500">Проверка: автоматическая по выводу, скрытые тесты и анализ структуры кода. Код выполняется только в вашем браузере, на сервер не отправляется. Подробнее о ресурсах: <Link href="/resources" className="underline">Материалы</Link>.</p>
      </section>
    </div>
  );
}
