import "server-only";
import fs from "node:fs";
import path from "node:path";
import { LUAU_DOCS } from "@/data/luauDocs";
import { ALL_LESSONS, MODULES } from "@/data/course";

const BASE = path.join(process.cwd(), "data", "api");
const cache = new Map<string, unknown>();

export function readJson<T>(rel: string): T | null {
  if (cache.has(rel)) return cache.get(rel) as T;
  try {
    const v = JSON.parse(fs.readFileSync(path.join(BASE, rel), "utf8")) as T;
    cache.set(rel, v);
    return v;
  } catch {
    return null;
  }
}

export type Entry = { k: string; id: string; n: string; par?: string; c: string; s: string; tg: string[]; x: string; lay: "lang" | "stdlib" | "engine" | "course" };
export type Param = { n: string; t: string; d?: string; s: string };
export type Ret = { t: string; s: string };
export type Member = { n: string; k: "prop" | "method" | "event" | "callback"; tg: string[]; sr: string; sw: string; ts?: string; dp: string; s: string; d: string; doc: boolean; t?: string; p?: Param[]; r?: Ret[] };
export type ClassData = { name: string; summary: string; description: string; superclass: string | null; subclasses: string[]; tags: string[]; service: boolean; doc: boolean; dp: string; memoryCategory: string; members: Member[] };
export type Meta = { generatedAt: string; studioVersion: string; dumpVersion: number; counts: Record<string, number>; sources: string[] };

export const meta = () => readJson<Meta>("meta.json");
export const getClass = (n: string) => (/^\w+$/.test(n) ? readJson<ClassData>(`classes/${n}.json`) : null);
export const getEnum = (n: string) => (/^\w+$/.test(n) ? readJson<{ name: string; summary: string; description: string; dp: string; doc: boolean; items: { n: string; v: number; s: string; dp: string }[] }>(`enums/${n}.json`) : null);
export type DtMember = { n: string; full: string; s: string; d: string; p: Param[]; r: Ret[]; t?: string; dp: string };
export const getDatatype = (n: string) =>
  /^\w+$/.test(n)
    ? readJson<{ name: string; summary: string; description: string; dp: string; constructors: DtMember[]; constants: DtMember[]; properties: DtMember[]; methods: DtMember[]; functions: DtMember[]; ops: { op: string; a: string; b: string; r: string; s: string }[] }>(`datatypes/${n}.json`)
    : null;
export type LibFn = { n: string; full: string; s: string; d: string; p: Param[]; r: Ret[]; t?: string; dp: string; tg: string[] };
export const getLib = (n: string) => (/^\w+$/.test(n) ? readJson<{ name: string; layer: string; summary: string; description: string; functions: LibFn[]; properties: LibFn[] }>(`libs/${n}.json`) : null);
export type GlobalFn = { n: string; layer: string; isFn: boolean; s: string; d: string; p: Param[]; r: Ret[]; t?: string; dp: string; tg: string[] };
export const getGlobals = () => readJson<GlobalFn[]>("globals.json") ?? [];
export const getNames = () => readJson<{ classes: string[]; datatypes: string[]; libs: string[] }>("names.json");

let merged: { entries: Entry[]; lc: string[]; full: string[]; disp: string[] } | null = null;
export function getIndex() {
  if (merged) return merged;
  const gen = readJson<Entry[]>("index.json") ?? [];
  const entries: Entry[] = gen.map((e) => (e.par === "coroutine" || e.id === "lib/coroutine" ? { ...e, c: "Coroutines" } : e));
  for (const d of LUAU_DOCS) entries.push({ k: "luau", id: `luau/${d.slug}`, n: d.title, c: d.cat, s: d.summary.slice(0, 170), tg: [], x: d.slug, lay: "lang" });
  for (const l of ALL_LESSONS) {
    const m = MODULES.find((x) => x.id === l.module);
    entries.push({ k: "lesson", id: `learn/${l.module}/${l.slug}`, n: l.title, par: m?.title, c: "Уроки", s: l.summary.slice(0, 170), tg: [], x: l.keywords ?? "", lay: "course" });
  }
  const lc = entries.map((e) => (e.n + " " + (e.x || "")).toLowerCase());
  const full = entries.map((e) => {
    let f = e.n;
    if (e.par && !e.id.startsWith("learn/")) {
      const n = e.n.toLowerCase(), p = e.par.toLowerCase();
      f = n.startsWith(p + ".") || n.startsWith(p + ":") ? e.n : `${e.par}.${e.n}`;
    }
    return f.toLowerCase().replace(/:/g, ".");
  });
  const disp = entries.map((e) => {
    if (!e.par || e.id.startsWith("learn/") || /[.:]/.test(e.n)) return e.n;
    return `${e.par}${e.k === "method" || e.k === "callback" ? ":" : "."}${e.n}`;
  });
  merged = { entries, lc, full, disp };
  return merged;
}

export const hrefOf = (e: Pick<Entry, "id">) => (e.id.startsWith("learn/") ? `/${e.id}` : `/docs/ref/${e.id}`);

export type SearchOpts = { q?: string; cat?: string; layer?: string; kind?: string; letter?: string; limit?: number; offset?: number; hideDep?: boolean };

export function search({ q = "", cat, layer, kind, letter, limit = 40, offset = 0, hideDep }: SearchOpts) {
  const { entries, lc, full, disp } = getIndex();
  const query = q.toLowerCase().trim().replace(/\(\)/g, "").replace(/:/g, ".").replace(/\s+/g, " ");
  const tokens = query.split(/[\s.]+/).filter(Boolean);
  const scored: [number, number][] = [];
  const kindPriority: Record<string, number> = { service: 6, class: 5, lib: 5, global: 5, datatype: 4, enum: 3, luau: 5, lesson: 2 };
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    if (cat && e.c !== cat) continue;
    if (layer && e.lay !== layer) continue;
    if (kind && e.k !== kind) continue;
    if (hideDep && e.tg.includes("dep")) continue;
    if (letter && !(e.n.replace(/^.*[.:]/, "")[0] || "").toLowerCase().startsWith(letter.toLowerCase())) continue;
    let score = 1;
    if (query) {
      const f = full[i];
      const n = e.n.toLowerCase();
      const short = n.replace(/^.*[.:]/, "");
      if (f === query || n === query) score = 1000;
      else if (short === query) score = 900;
      else if (f.startsWith(query)) score = 700;
      else if (short.startsWith(query)) score = 650;
      else if (f.includes(query)) score = 500;
      else if (tokens.length && tokens.every((t) => lc[i].includes(t) || f.includes(t))) score = 300;
      else if (tokens.length && tokens.every((t) => lc[i].includes(t) || e.s.toLowerCase().includes(t) || f.includes(t))) score = 120;
      else continue;
      score += kindPriority[e.k] ?? 0;
      if (e.tg.includes("dep")) score -= 40;
      score -= Math.min(30, f.length / 4);
    }
    scored.push([score, i]);
  }
  if (query) scored.sort((a, b) => b[0] - a[0]);
  else scored.sort((a, b) => full[a[1]].localeCompare(full[b[1]]));
  const total = scored.length;
  const results = scored.slice(offset, offset + limit).map(([, i]) => ({ ...entries[i], href: hrefOf(entries[i]), full: disp[i] }));
  return { total, results };
}

export function categoryCounts() {
  const { entries } = getIndex();
  const out: Record<string, number> = {};
  for (const e of entries) out[e.c] = (out[e.c] || 0) + 1;
  return out;
}
