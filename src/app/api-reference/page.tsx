import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { meta, search } from "@/lib/api-data";
import { DocsFilters } from "@/components/docs/DocsClient";
import { ResultList } from "@/components/docs/DocsParts";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = { title: "Справочник API Roblox" };
export const dynamic = "force-dynamic";
const PAGE = 60;
const TABS = [
  { v: "services", label: "Сервисы" }, { v: "classes", label: "Классы" }, { v: "enums", label: "Enum" }, { v: "datatypes", label: "Типы данных" }, { v: "libs", label: "Библиотеки" }, { v: "globals", label: "Глобальные" },
];
const KIND: Record<string, string> = { services: "service", classes: "class", enums: "enum", datatypes: "datatype", libs: "lib", globals: "global" };

export default async function ApiRef({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const tab = TABS.some((t) => t.v === sp.tab) ? sp.tab! : "services";
  const page = Math.max(1, Number(sp.page) || 1);
  const res = search({ q: sp.q, kind: KIND[tab], layer: sp.layer, letter: sp.letter, limit: PAGE, offset: (page - 1) * PAGE });
  const pages = Math.ceil(res.total / PAGE);
  const m = meta();
  const href = (p: number) => {
    const n = new URLSearchParams({ tab });
    for (const k of ["q", "layer", "letter"]) if (sp[k]) n.set(k, sp[k]!);
    n.set("page", String(p));
    return `/api-reference?${n.toString()}`;
  };
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Reveal>
        <h1 className="text-4xl font-extrabold text-white">Справочник API Roblox</h1>
        <p className="mt-2 max-w-3xl text-slate-400">Полный каталог публичного API движка, собранный автоматически из официального API Dump: {m ? `${m.counts.classes} классов (из них ${m.counts.services} с тегом Service), ${m.counts.members.toLocaleString("ru-RU")} членов, ${m.counts.enums} перечислений, ${m.counts.datatypes} типов данных` : ""}. Это отдельный уровень — он не входит в сам язык Luau.</p>
      </Reveal>
      <div className="mt-6"><Suspense><DocsFilters showCat={false} base="/api-reference" tabs={TABS} /></Suspense></div>
      <div className="mb-3 mt-6 flex justify-between text-sm text-slate-400"><span>Найдено: <b className="text-white">{res.total.toLocaleString("ru-RU")}</b></span><span>Страница {page} из {Math.max(1, pages)}</span></div>
      <ResultList rows={res.results} />
      {pages > 1 && <div className="mt-5 flex justify-center gap-3">{page > 1 && <Link href={href(page - 1)} className="btn btn-ghost btn-sm">← Назад</Link>}{page < pages && <Link href={href(page + 1)} className="btn btn-ghost btn-sm">Далее →</Link>}</div>}
      <p className="mt-8 text-xs text-slate-500">Часть классов — внутренние/служебные или доступны только в Studio и плагинах (это отмечено на странице тегами и уровнем Security). Источник: Roblox-Client-Tracker и creator-docs{m ? `, версия Studio ${m.studioVersion.split("\n")[0]}, обновлено ${new Date(m.generatedAt).toLocaleDateString("ru-RU")}` : ""}.</p>
    </div>
  );
}
