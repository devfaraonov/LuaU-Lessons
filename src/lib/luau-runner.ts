"use client";

export type OutLine = { k: "print" | "warn" | "error" | "mark"; t: string };
export type RunResult = { out: OutLine[]; err?: string; compile?: boolean; ms: number; timeout?: boolean };
export type Job = { code: string; sim?: boolean };

let worker: Worker | null = null;
let ready: Promise<void> | null = null;
let seq = 0;
const pending = new Map<number, (r: RunResult[]) => void>();

function boot(): Promise<void> {
  if (ready && worker) return ready;
  worker = new Worker("/luau/worker.js", { type: "module" });
  ready = new Promise<void>((resolve, reject) => {
    const w = worker!;
    w.onmessage = (e: MessageEvent) => {
      if (e.data?.ready) return resolve();
      const cb = pending.get(e.data.id);
      if (cb) {
        pending.delete(e.data.id);
        cb(e.data.results);
      }
    };
    w.onerror = (e) => {
      reject(new Error(e.message || "Не удалось загрузить песочницу Luau"));
      worker = null;
      ready = null;
    };
  });
  return ready;
}

function kill() {
  worker?.terminate();
  worker = null;
  ready = null;
}

/** Запускает задания в изолированном Web Worker с настоящим Luau (WASM). */
export async function runJobs(jobs: Job[], timeoutMs = 7000): Promise<RunResult[]> {
  try {
    await Promise.race([boot(), new Promise((_, rej) => setTimeout(() => rej(new Error("Песочница Luau не загрузилась за 20 секунд")), 20000))]);
  } catch (e) {
    kill();
    const msg = e instanceof Error ? e.message : String(e);
    return jobs.map(() => ({ out: [{ k: "error", t: msg }], err: msg, ms: 0 }));
  }
  const id = ++seq;
  return new Promise<RunResult[]>((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      kill();
      const msg = "Превышено время выполнения (7 с). Возможно, в коде бесконечный цикл без task.wait(). Выполнение прервано.";
      resolve(jobs.map(() => ({ out: [{ k: "error", t: msg }], err: msg, ms: timeoutMs, timeout: true })));
    }, timeoutMs);
    pending.set(id, (r) => {
      clearTimeout(timer);
      resolve(r);
    });
    worker!.postMessage({ id, jobs });
  });
}
