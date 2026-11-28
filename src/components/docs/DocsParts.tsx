import Link from "next/link";
import { KIND_LABEL, LAYERS } from "@/lib/docs-util";
import type { Param, Ret } from "@/lib/api-data";

type Row = { id: string; n: string; par?: string; c: string; s: string; k: string; lay: string; href: string; full: string; tg: string[] };

export function LayerBadge({ layer }: { layer: string }) {
  const l = LAYERS[layer as keyof typeof LAYERS] ?? LAYERS.engine;
  return <span className={`chip ${l.cls}`} title={l.note}>{l.label}</span>;
}

export function ResultList({ rows }: { rows: Row[] }) {
  if (!rows.length) return <div className="card p-10 text-center text-slate-400">Ничего не найдено. Измените запрос или сбросьте фильтры.</div>;
  return (
    <ul className="grid gap-2">
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={r.href} className="card card-hover flex flex-col gap-1 p-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex min-w-0 shrink-0 items-center gap-2 sm:w-[46%]">
              <LayerBadge layer={r.lay} />
              <span className="truncate font-mono text-sm font-semibold text-white">{r.k === "luau" || r.id.startsWith("learn/") ? r.n : r.full}</span>
            </div>
            <div className="min-w-0 flex-1 truncate text-sm text-slate-400">
              <span className="mr-2 text-xs text-slate-500">{KIND_LABEL[r.k] ?? r.k}</span>{r.s}
            </div>
            {r.tg.includes("dep") && <span className="chip chip-red">устарел</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function TypeText({ t, known }: { t: string; known: { classes: Set<string>; datatypes: Set<string>; enums?: Set<string> } }) {
  const parts = t.split(/([A-Za-z_][A-Za-z0-9_]*)/g);
  return (
    <code className="font-mono text-xs text-cyan-200">
      {parts.map((p, i) => {
        if (known.datatypes.has(p)) return <Link key={i} href={`/docs/ref/datatype/${p}`} className="underline decoration-dotted hover:text-white">{p}</Link>;
        if (known.classes.has(p)) return <Link key={i} href={`/docs/ref/class/${p}`} className="underline decoration-dotted hover:text-white">{p}</Link>;
        return <span key={i}>{p}</span>;
      })}
    </code>
  );
}

export function ParamsTable({ params, known }: { params: Param[]; known: { classes: Set<string>; datatypes: Set<string> } }) {
  if (!params.length) return <p className="text-sm text-slate-400">Параметров нет.</p>;
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead className="bg-white/5 text-xs uppercase tracking-wider text-slate-400"><tr><th className="p-3">Параметр</th><th className="p-3">Тип</th><th className="p-3">По умолчанию</th><th className="p-3">Описание</th></tr></thead>
        <tbody className="divide-y divide-white/5">
          {params.map((p, i) => (
            <tr key={i}><td className="p-3 font-mono text-violet-200">{p.n}</td><td className="p-3"><TypeText t={p.t} known={known} /></td><td className="p-3 font-mono text-xs text-slate-400">{p.d ?? "—"}</td><td className="p-3 text-slate-300">{p.s || <span className="text-slate-500">Описание в источнике отсутствует</span>}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ReturnsList({ rets, known }: { rets: Ret[]; known: { classes: Set<string>; datatypes: Set<string> } }) {
  if (!rets.length) return <p className="text-sm text-slate-400">Ничего не возвращает (void).</p>;
  return (
    <ul className="space-y-2">
      {rets.map((r, i) => (
        <li key={i} className="flex flex-wrap items-start gap-2 text-sm"><TypeText t={r.t} known={known} /><span className="text-slate-300">{r.s || <span className="text-slate-500">Описание в источнике отсутствует</span>}</span></li>
      ))}
    </ul>
  );
}

export function SourceFooter({ studio, date, doc }: { studio: string; date: string; doc: boolean }) {
  return (
    <div className="mt-10 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-slate-400">
      <div><b className="text-slate-300">Источник:</b> Roblox API Dump (Roblox-Client-Tracker) и creator-docs (create.roblox.com/docs/reference/engine). Описания — на английском языке, как в официальной документации.</div>
      <div><b className="text-slate-300">Версия Studio:</b> {studio} · <b className="text-slate-300">Актуально на:</b> {date}</div>
      {!doc && <div className="mt-1 text-amber-300">⚠ Для этого элемента в официальной документации нет описания — сведения взяты только из API Dump (типы, параметры, права). Содержание требует проверки.</div>}
    </div>
  );
}
