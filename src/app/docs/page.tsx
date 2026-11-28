import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { categoryCounts, meta, search } from "@/lib/api-data";
import { CATEGORIES, LAYERS } from "@/lib/docs-util";
import { DocsFilters } from "@/components/docs/DocsClient";
import { ResultList } from "@/components/docs/DocsParts";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = { title: "Документация" };
export const dynamic = "force-dynamic";
const PAGE = 50;

export default async function DocsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const filtered = !!(sp.q || sp.cat || sp.layer || sp.letter);
  const counts = categoryCounts();
  const m = meta();
  const res = search({ q: sp.q, cat: sp.cat, layer: sp.layer, letter: sp.letter, limit: PAGE, offset: (page - 1) * PAGE });
  const pages = Math.ceil(res.total / PAGE);
  const href = (p: number) => {
    const n = new URLSearchParams();
    for (const k of ["q", "cat", "layer", "letter"]) if (sp[k]) n.set(k, sp[k]!);
    n.set("page", String(p));
    return `/docs?${n.toString()}`;
  };
  const cats = CATEGORIES.map((c) => ({ name: c.name, count: counts[c.name] ?? 0 }));
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Reveal>
        <h1 className="text-4xl font-extrabold text-white">Документация</h1>
        <p className="mt-2 max-w-3xl text-slate-400">Энциклопедия Luau и Roblox API: {m ? `${m.counts.entries.toLocaleString("ru-RU")} записей` : "записи"} с мощным поиском. Три уровня документации чётко разделены: <span className="chip">Язык Luau</span> <span className="chip chip-cyan">Стандартные библиотеки</span> <span className="chip chip-amber">API Roblox</span></p>
      </Reveal>
      <div className="mt-6"><Suspense><DocsFilters cats={cats} /></Suspense></div>

      {!filtered && (
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-bold text-white">Категории</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c.slug} delay={(i % 3) * 0.05}>
                <Link href={`/docs?cat=${encodeURIComponent(c.name)}`} className="card card-hover block h-full p-4">
                  <div className="mb-2 flex items-center justify-between"><span className={`chip ${LAYERS[c.layer].cls}`}>{LAYERS[c.layer].label}</span><span className="text-xs text-slate-500">{(counts[c.name] ?? 0).toLocaleString("ru-RU")}</span></div>
                  <h3 className="font-bold text-white">{c.name}</h3><p className="mt-1 text-sm text-slate-400">{c.desc}</p>
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3 text-sm"><Link href="/api-reference" className="btn btn-ghost btn-sm">Справочник API Roblox →</Link><Link href="/docs/ref/lib/task" className="btn btn-ghost btn-sm">task</Link><Link href="/docs/ref/class/Instance" className="btn btn-ghost btn-sm">Instance</Link><Link href="/docs/ref/datatype/RBXScriptSignal" className="btn btn-ghost btn-sm">RBXScriptSignal</Link><Link href="/docs/ref/class/Players" className="btn btn-ghost btn-sm">Players</Link></div>
        </section>
      )}

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between text-sm text-slate-400"><span>{filtered ? "Результаты" : "Все записи (А–Я)"}: <b className="text-white">{res.total.toLocaleString("ru-RU")}</b></span><span>Страница {page} из {Math.max(1, pages)}</span></div>
        <ResultList rows={res.results} />
        {pages > 1 && (
          <div className="mt-5 flex items-center justify-center gap-3">
            {page > 1 && <Link href={href(page - 1)} className="btn btn-ghost btn-sm">← Назад</Link>}
            {page < pages && <Link href={href(page + 1)} className="btn btn-ghost btn-sm">Далее →</Link>}
          </div>
        )}
      </section>
      {m && <p className="mt-8 text-xs text-slate-500">Каталог API собран {new Date(m.generatedAt).toLocaleDateString("ru-RU")} · версия Studio {m.studioVersion.split("\n")[0]} · источники: Roblox-Client-Tracker (API Dump), creator-docs. Элементы без описания в официальной документации помечаются как требующие проверки.</p>}
    </div>
  );
}
