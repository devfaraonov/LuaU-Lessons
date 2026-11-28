"use client";
import type { Check, PracticeTask } from "@/data/practice";
import { runJobs, type RunResult } from "./luau-runner";

export type CheckResult = { ok: boolean; label: string; detail?: string };
export type Verdict = { run: RunResult; checks: CheckResult[]; passed: boolean };

const lines = (r: RunResult, warn = false) =>
  r.out.filter((o) => o.k === "print" || (warn && o.k === "warn")).map((o) => (o.k === "warn" ? "W:" + o.t : o.t).trim());
const afterMark = (r: RunResult, warn = false) => {
  const i = r.out.findIndex((o) => o.k === "mark");
  const part = i >= 0 ? r.out.slice(i + 1) : r.out;
  return part.filter((o) => o.k === "print" || (warn && o.k === "warn")).map((o) => o.t.trim());
};
const eq = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const fmt = (a: string[]) => (a.length ? a.join(" ⏎ ") : "(пусто)");

export async function runCode(code: string, sim: boolean) {
  const [r] = await runJobs([{ code, sim }]);
  return r;
}

export async function checkTask(task: PracticeTask, code: string): Promise<Verdict> {
  const jobs = [{ code, sim: !!task.sim }];
  const extra: { check: Check; idx: number }[] = [];
  for (const c of task.checks) {
    if (c.kind === "hidden") {
      extra.push({ check: c, idx: jobs.length });
      jobs.push({ code: code + "\n__mark()\n" + c.run, sim: !!task.sim });
    } else if (c.kind === "vary") {
      if (!code.includes(c.from)) {
        extra.push({ check: c, idx: -1 });
      } else {
        extra.push({ check: c, idx: jobs.length });
        jobs.push({ code: code.replace(c.from, c.to), sim: !!task.sim });
      }
    }
  }
  const results = await runJobs(jobs);
  const main = results[0];
  const checks: CheckResult[] = [];
  if (main.err) {
    return { run: main, passed: false, checks: [{ ok: false, label: main.compile ? "Синтаксическая ошибка" : "Ошибка выполнения", detail: main.err }] };
  }
  const runtimeErr = main.out.find((o) => o.k === "error");
  if (runtimeErr) checks.push({ ok: false, label: "Ошибка времени выполнения", detail: runtimeErr.t });
  for (const c of task.checks) {
    switch (c.kind) {
      case "output": {
        const got = lines(main);
        checks.push({ ok: eq(got, c.expect), label: c.msg ?? "Вывод программы совпадает с ожидаемым", detail: eq(got, c.expect) ? undefined : `Ожидалось: ${fmt(c.expect)}\nПолучено: ${fmt(got)}` });
        break;
      }
      case "stream": {
        const got = lines(main, true);
        checks.push({ ok: eq(got, c.expect), label: c.msg ?? "Порядок вывода print/warn верный", detail: eq(got, c.expect) ? undefined : `Ожидалось: ${fmt(c.expect)}\nПолучено: ${fmt(got)}` });
        break;
      }
      case "outputRe": {
        const got = lines(main);
        const ok = got.length === 1 && new RegExp(c.re).test(got[0]);
        checks.push({ ok, label: c.msg ?? "Вывод соответствует шаблону", detail: ok ? undefined : `Получено: ${fmt(got)}` });
        break;
      }
      case "lines": {
        const n = lines(main).length;
        checks.push({ ok: n === c.n, label: c.msg ?? `Выведено строк: ${c.n}`, detail: n === c.n ? undefined : `Выведено строк: ${n}` });
        break;
      }
      case "nonEmpty": {
        const got = lines(main);
        checks.push({ ok: got.length > 0 && got.every((l) => l !== "" && l !== "nil"), label: c.msg ?? "Выведено непустое значение" });
        break;
      }
      case "code": {
        const found = new RegExp(c.re).test(code.replace(/--[^\n]*/g, ""));
        checks.push({ ok: c.negate ? !found : found, label: c.msg });
        break;
      }
      case "hidden": {
        const e = extra.find((x) => x.check === c)!;
        const r = results[e.idx];
        const got = afterMark(r);
        const ok = !r.err && eq(got, c.expect);
        checks.push({ ok, label: c.msg ?? "Скрытые тесты пройдены", detail: ok ? undefined : r.err ? r.err : `Скрытый тест: ожидалось ${fmt(c.expect)}, получено ${fmt(got)}` });
        break;
      }
      case "vary": {
        const e = extra.find((x) => x.check === c)!;
        if (e.idx < 0) {
          checks.push({ ok: false, label: c.msg ?? "Скрытый тест", detail: `Не найдена строка «${c.from}» — не изменяйте стартовый код.` });
          break;
        }
        const r = results[e.idx];
        const got = lines(r);
        const ok = !r.err && eq(got, c.expect);
        checks.push({ ok, label: c.msg ?? "Скрытый тест", detail: ok ? undefined : r.err ?? `Ожидалось: ${fmt(c.expect)}; получено: ${fmt(got)}` });
        break;
      }
    }
  }
  return { run: main, checks, passed: checks.every((c) => c.ok) };
}
