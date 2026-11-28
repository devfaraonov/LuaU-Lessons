import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CodeBlock from "@/components/CodeBlock";
import DocText from "@/components/docs/DocText";
import { ClassMembers, FavButton } from "@/components/docs/DocsClient";
import { LayerBadge, ParamsTable, ReturnsList, SourceFooter, TypeText } from "@/components/docs/DocsParts";
import { LUAU_DOCS } from "@/data/luauDocs";
import { EXTRAS } from "@/data/docExtras";
import { getClass, getDatatype, getEnum, getGlobals, getLib, getNames, meta, type ClassData, type Member } from "@/lib/api-data";
import { KIND_LABEL, memberSignature } from "@/lib/docs-util";
import { TriangleAlert, Lightbulb, Route } from "lucide-react";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string[] }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = (await params).slug.map(decodeURIComponent);
  return { title: s.slice(1).join(s[0] === "class" ? ":" : ".") || "Справочник" };
}

const clean = (s: string) => s.replace(/`?(Class|Datatype|Enum|Library)\.([\w.:]+)(\(\))?(\|([^`]+))?`?/g, (_m, _a, c, _d, _e, e) => e || c.split(/[.:]/).pop());

function Head({ layer, kind, title, sub, favId, chips, crumbs }: { layer: string; kind: string; title: string; sub?: string; favId: string; chips?: React.ReactNode; crumbs: [string, string][] }) {
  return (
    <>
      <nav className="mb-4 flex flex-wrap gap-2 text-sm text-slate-400" aria-label="Хлебные крошки"><Link href="/docs" className="hover:text-white">Документация</Link>{crumbs.map(([h, l]) => <span key={h}>/ <Link href={h} className="hover:text-white">{l}</Link></span>)}</nav>
      <div className="flex flex-wrap items-center gap-2"><LayerBadge layer={layer} /><span className="chip chip-gray">{kind}</span>{chips}</div>
      <h1 className="mt-3 break-words font-mono text-3xl font-extrabold text-white md:text-4xl">{title}</h1>
      {sub && <p className="mt-2 text-lg text-slate-300">{sub}</p>}
      <div className="mt-4"><FavButton id={favId} title={title} /></div>
    </>
  );
}
const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 mt-9 text-xl font-bold text-white">{children}</h2>;
const Empty = () => <p className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-3 text-sm text-amber-200">В официальной документации нет описания для этого элемента — информация требует проверки.</p>;

function SimpleList({ items, base }: { items: { n: string; s: string; extra?: string }[]; base: string }) {
  return <ul className="grid gap-2">{items.map((i) => <li key={i.n}><Link href={`${base}/${encodeURIComponent(i.n)}`} className="card card-hover flex flex-col gap-1 p-3 sm:flex-row sm:items-center sm:gap-4"><span className="shrink-0 font-mono text-sm font-semibold text-white sm:w-72 sm:truncate">{i.n}</span>{i.extra && <span className="shrink-0 font-mono text-xs text-cyan-300">{i.extra}</span>}<span className="min-w-0 flex-1 truncate text-sm text-slate-400">{clean(i.s)}</span></Link></li>)}</ul>;
}

type Known = { classes: Set<string>; datatypes: Set<string> };
function MemberBody({ m, known, extraId }: { m: { s: string; d: string; t?: string }; known: Known; extraId: string }) {
  const x = EXTRAS[extraId];
  return (
    <>
      {m.s ? <DocText text={m.s} /> : <Empty />}
      {m.d && m.d !== m.s && <DocText text={m.d} />}
      {m.t && <div className="mt-3 text-sm text-slate-300">Тип значения: <TypeText t={m.t} known={known} /></div>}
      {x && (
        <>
          <H>Когда использовать</H><p className="prose-luau"><span>{x.when}</span></p>
          {x.diff && <><H>Отличия и важные нюансы</H><p className="prose-luau"><span>{x.diff}</span></p></>}
          <H>Типичные ошибки</H><ul className="space-y-2">{x.mistakes.map((t) => <li key={t} className="flex gap-3 rounded-xl border border-red-400/20 bg-red-500/5 p-3 text-sm text-slate-300"><TriangleAlert size={16} className="mt-0.5 shrink-0 text-red-300" />{t}</li>)}</ul>
          <H>Практические сценарии</H><ul className="space-y-2">{x.scenarios.map((t) => <li key={t} className="flex gap-3 rounded-xl border border-cyan-400/20 bg-cyan-500/5 p-3 text-sm text-slate-300"><Route size={16} className="mt-0.5 shrink-0 text-cyan-300" />{t}</li>)}</ul>
          <H>Пример</H><CodeBlock code={x.example} title="example.luau" />
        </>
      )}
    </>
  );
}

export default async function Ref({ params }: P) {
  const slug = (await params).slug.map(decodeURIComponent);
  const [kind, a, b] = slug;
  const m = meta();
  const studio = (m?.studioVersion ?? "").split("\n")[0];
  const date = m ? new Date(m.generatedAt).toLocaleDateString("ru-RU") : "—";
  const names = getNames();
  const known: Known = { classes: new Set(names?.classes ?? []), datatypes: new Set(names?.datatypes ?? []) };
  const favId = slug.join("/");

  if (kind === "luau" && a) {
    const d = LUAU_DOCS.find((x) => x.slug === a);
    if (!d) notFound();
    return (
      <div className="mx-auto max-w-4xl px-5 py-10">
        <Head layer="lang" kind={d.cat} title={d.title} sub={d.summary} favId={favId} crumbs={[[`/docs?cat=${encodeURIComponent(d.cat)}`, d.cat]]} />
        {d.syntax && <><H>Синтаксис</H><CodeBlock code={d.syntax} lineNumbers={false} /></>}
        <H>Пример</H><CodeBlock code={d.example} />
        {d.notes && <><H>Особенности и частые ошибки</H><ul className="space-y-2">{d.notes.map((n) => <li key={n} className="flex gap-3 rounded-xl border border-amber-400/20 bg-amber-500/5 p-3 text-sm text-slate-300"><Lightbulb size={16} className="mt-0.5 shrink-0 text-amber-300" />{n}</li>)}</ul></>}
        {d.related && <><H>Связанные темы</H><div className="flex flex-wrap gap-2">{d.related.map((r) => <Link key={r} className="chip chip-cyan !px-3 !py-1.5" href={r.includes("/") ? `/docs/ref/${r}` : `/docs/ref/luau/${r}`}>{r.split("/").pop()}</Link>)}</div></>}
        <div className="mt-10 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs text-slate-400"><b className="text-slate-300">Источник:</b> luau.org (язык Luau) — материал изложен на русском языке. Это возможность <b>самого языка</b>, а не API движка Roblox.</div>
      </div>
    );
  }

  if (kind === "class" && a) {
    const cls = getClass(a);
    if (!cls) notFound();
    const chain: ClassData[] = [];
    let cur: ClassData | null = cls;
    while (cur?.superclass) {
      cur = getClass(cur.superclass);
      if (cur) chain.push(cur);
    }
    const all: { cls: string; from?: string; m: Member }[] = [...cls.members.map((x) => ({ cls: cls.name, m: x })), ...chain.flatMap((c) => c.members.map((x) => ({ cls: c.name, from: c.name, m: x })))];

    if (b) {
      const hit = all.find((x) => x.m.n === b);
      if (!hit) notFound();
      const mem = hit.m;
      const owner = hit.cls;
      const sig = memberSignature(cls.name, mem, cls.service);
      const siblings = (getClass(owner)?.members ?? []).filter((x) => x.k === mem.k && x.n !== mem.n).slice(0, 8);
      return (
        <div className="mx-auto max-w-4xl px-5 py-10">
          <Head layer="engine" kind={`${cls.name} / ${KIND_LABEL[mem.k]}`} title={`${cls.name}${mem.k === "method" ? ":" : "."}${mem.n}`} favId={favId} crumbs={[[`/docs/ref/class/${cls.name}`, cls.name]]}
            chips={<>{hit.from && <span className="chip chip-gray">унаследовано от {hit.from}</span>}{mem.dp && <span className="chip chip-red">устарел</span>}{mem.tg.filter((t) => t !== "Deprecated").map((t) => <span key={t} className="chip chip-gray">{t === "Yields" ? "Yields (приостанавливает поток)" : t}</span>)}{mem.ts && <span className="chip chip-green">Потокобезопасность: {mem.ts}</span>}</>} />
          {mem.dp && <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">⚠ Устаревший элемент: {mem.dp === "Deprecated" ? "помечен как Deprecated в API Dump" : mem.dp}</div>}
          <div className="mt-6"><MemberBody m={mem} known={known} extraId={`class/${owner}/${mem.n}`} /></div>
          <H>Синтаксис</H><CodeBlock code={sig.syntax} lineNumbers={false} />
          {mem.k !== "prop" && <><H>Параметры</H><ParamsTable params={mem.p ?? []} known={known} /></>}
          {(mem.k === "method" || mem.k === "callback") && <><H>Возвращаемое значение</H><ReturnsList rets={mem.r ?? []} known={known} /></>}
          {!EXTRAS[`class/${owner}/${mem.n}`] && <><H>Пример использования</H><CodeBlock code={sig.example} /><p className="mt-2 text-xs text-slate-500">Шаблон сгенерирован автоматически из сигнатуры API; подставьте реальные значения.</p></>}
          <H>Ограничения и разрешения</H>
          <ul className="space-y-1 text-sm text-slate-300"><li>Безопасность чтения: <code className="inline-code">{mem.sr}</code>{mem.k === "prop" && <> · записи: <code className="inline-code">{mem.sw}</code></>}</li><li>Потокобезопасность (Parallel Luau): <code className="inline-code">{mem.ts ?? "не указана"}</code></li>{mem.sr !== "None" && <li className="text-amber-300">Уровень доступа выше None — элемент недоступен обычным игровым скриптам (плагины/Studio/внутреннее использование).</li>}</ul>
          {mem.k === "event" && <div className="mt-6 rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-4 text-sm text-slate-300"><b className="text-emerald-300">Это событие, а не метод.</b> Его не вызывают — на него подписываются: <code className="inline-code">Connect</code>, <code className="inline-code">Once</code> или <code className="inline-code">Wait</code>. <Link className="text-cyan-300 underline" href="/docs/ref/datatype/RBXScriptSignal">RBXScriptSignal</Link></div>}
          {mem.k === "method" && <div className="mt-6 rounded-xl border border-cyan-400/20 bg-cyan-500/5 p-4 text-sm text-slate-300"><b className="text-cyan-300">Это метод.</b> Его вызывают через двоеточие: <code className="inline-code">{cls.service ? cls.name : "object"}:{mem.n}(…)</code>. Не путайте с событиями.</div>}
          <H>Связанные элементы</H>
          <div className="flex flex-wrap gap-2"><Link className="chip chip-cyan !px-3 !py-1.5" href={`/docs/ref/class/${cls.name}`}>Класс {cls.name}</Link>{hit.from && <Link className="chip chip-cyan !px-3 !py-1.5" href={`/docs/ref/class/${hit.from}`}>Класс {hit.from}</Link>}{siblings.map((s) => <Link key={s.n} className="chip chip-gray !px-3 !py-1.5" href={`/docs/ref/class/${owner}/${s.n}`}>{s.n}</Link>)}</div>
          <SourceFooter studio={studio} date={date} doc={mem.doc} />
        </div>
      );
    }

    const creatable = !cls.tags.includes("NotCreatable");
    const list = all.map((x) => ({ n: x.m.n, k: x.m.k, s: clean(x.m.s).replace(/\s+/g, " ").slice(0, 140), t: x.m.k === "prop" ? x.m.t : undefined, sig: x.m.k === "method" ? (x.m.p ?? []).map((p) => p.n).join(", ") : undefined, dp: !!x.m.dp, from: x.from, cls: x.cls }));
    return (
      <div className="mx-auto max-w-5xl px-5 py-10">
        <Head layer="engine" kind={cls.service ? "Сервис" : "Класс"} title={cls.name} sub={clean(cls.summary)} favId={favId} crumbs={[]} chips={<>{cls.dp && <span className="chip chip-red">устарел</span>}{cls.tags.map((t) => <span key={t} className="chip chip-gray">{t}</span>)}</>} />
        {chain.length > 0 && <p className="mt-3 text-sm text-slate-400">Наследование: {[cls, ...chain].map((c, i) => <span key={c.name}>{i > 0 && " → "}{i === 0 ? <b className="text-white">{c.name}</b> : <Link href={`/docs/ref/class/${c.name}`} className="text-cyan-300 hover:underline">{c.name}</Link>}</span>)}</p>}
        <div className="mt-6">{cls.description ? <DocText text={cls.description} /> : <Empty />}</div>
        <H>{cls.service ? "Как получить сервис" : "Как создать"}</H>
        <CodeBlock lineNumbers={false} code={cls.service ? `local ${cls.name} = game:GetService("${cls.name}")` : creatable ? `local obj = Instance.new("${cls.name}")\nobj.Parent = workspace` : `-- Класс ${cls.name} нельзя создать через Instance.new (NotCreatable).\n-- Объекты этого класса предоставляет движок или наследники.`} />
        <H>Члены класса ({cls.members.length} собственных{chain.length ? `, ${all.length - cls.members.length} унаследованных` : ""})</H>
        <ClassMembers members={list} />
        {cls.subclasses.length > 0 && <><H>Наследники ({cls.subclasses.length})</H><div className="flex flex-wrap gap-2">{cls.subclasses.slice(0, 80).map((s) => <Link key={s} href={`/docs/ref/class/${s}`} className="chip chip-gray !px-3 !py-1.5 hover:text-white">{s}</Link>)}</div></>}
        <H>Ограничения и разрешения</H>
        <p className="text-sm text-slate-300">{cls.members.filter((x) => x.sr !== "None" || x.sw !== "None").length} из {cls.members.length} собственных членов требуют повышенных прав (недоступны обычным скриптам). Подробности — на странице каждого члена.</p>
        <SourceFooter studio={studio} date={date} doc={cls.doc} />
      </div>
    );
  }

  if (kind === "enum" && a) {
    const e = getEnum(a);
    if (!e) notFound();
    if (b) {
      const it = e.items.find((i) => i.n === b);
      if (!it) notFound();
      return (
        <div className="mx-auto max-w-3xl px-5 py-10">
          <Head layer="engine" kind="Значение Enum" title={`Enum.${e.name}.${it.n}`} favId={favId} crumbs={[[`/docs/ref/enum/${e.name}`, `Enum.${e.name}`]]} chips={it.dp ? <span className="chip chip-red">устарел</span> : undefined} />
          <div className="mt-6">{it.s ? <DocText text={it.s} /> : <p className="text-slate-400">Отдельное описание в документации отсутствует.</p>}</div>
          <H>Значение</H><p className="text-sm text-slate-300">Числовое значение: <code className="inline-code">{it.v}</code></p>
          <H>Пример</H><CodeBlock code={`local value = Enum.${e.name}.${it.n}\nprint(value.Name, value.Value, value.EnumType)`} lineNumbers={false} />
          <SourceFooter studio={studio} date={date} doc={!!it.s} />
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-4xl px-5 py-10">
        <Head layer="engine" kind="Enum" title={`Enum.${e.name}`} sub={clean(e.summary)} favId={favId} crumbs={[]} chips={e.dp ? <span className="chip chip-red">устарел</span> : undefined} />
        <div className="mt-6"><DocText text={e.description} /></div>
        <H>Значения ({e.items.length})</H>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="w-full min-w-[480px] text-left text-sm"><thead className="bg-white/5 text-xs uppercase text-slate-400"><tr><th className="p-3">Имя</th><th className="p-3">Значение</th><th className="p-3">Описание</th></tr></thead><tbody className="divide-y divide-white/5">{e.items.map((i) => <tr key={i.n}><td className="p-3 font-mono"><Link className="text-violet-200 hover:underline" href={`/docs/ref/enum/${e.name}/${i.n}`}>{i.n}</Link>{i.dp && <span className="chip chip-red ml-2">устарел</span>}</td><td className="p-3 font-mono text-slate-400">{i.v}</td><td className="p-3 text-slate-300">{clean(i.s)}</td></tr>)}</tbody></table></div>
        <H>Пример</H><CodeBlock lineNumbers={false} code={`local value = Enum.${e.name}.${e.items[0]?.n}\nprint(value.Name, value.Value) --> ${e.items[0]?.n} ${e.items[0]?.v}`} />
        <SourceFooter studio={studio} date={date} doc={e.doc} />
      </div>
    );
  }

  if (kind === "datatype" && a) {
    const d = getDatatype(a);
    if (!d) notFound();
    const groups: [string, typeof d.constructors][] = [["Конструкторы", d.constructors], ["Константы", d.constants], ["Свойства", d.properties], ["Методы", d.methods], ["Функции", d.functions]];
    if (b) {
      const mem = [...d.constructors, ...d.constants, ...d.properties, ...d.methods, ...d.functions].find((x) => x.n === b);
      if (!mem) notFound();
      const isMethod = d.methods.includes(mem);
      const isStatic = d.constructors.includes(mem) || d.functions.includes(mem);
      const args = mem.p.map((p) => p.n).join(", ");
      const sigText = isMethod ? `${d.name.charAt(0).toLowerCase() + d.name.slice(1)}:${mem.n}(${args})` : isStatic ? `${d.name}.${mem.n}(${args})` : `${d.name}.${mem.n}`;
      return (
        <div className="mx-auto max-w-4xl px-5 py-10">
          <Head layer="engine" kind={`${d.name} / ${isMethod ? "Метод" : d.constructors.includes(mem) ? "Конструктор" : "Член"}`} title={mem.full || `${d.name}.${mem.n}`} favId={favId} crumbs={[[`/docs/ref/datatype/${d.name}`, d.name]]} chips={mem.dp ? <span className="chip chip-red">устарел</span> : undefined} />
          <div className="mt-6"><MemberBody m={mem} known={known} extraId={`datatype/${d.name}/${mem.n}`} /></div>
          <H>Синтаксис</H><CodeBlock lineNumbers={false} code={sigText + (mem.r.length ? `  --> ${mem.r.map((r) => r.t).join(", ")}` : mem.t ? `  -- ${mem.t}` : "")} />
          {(isMethod || isStatic) && <><H>Параметры</H><ParamsTable params={mem.p} known={known} /></>}
          {mem.r.length > 0 && <><H>Возвращаемое значение</H><ReturnsList rets={mem.r} known={known} /></>}
          {!EXTRAS[`datatype/${d.name}/${mem.n}`] && <><H>Пример использования</H><CodeBlock code={`${mem.r.length || !isMethod ? "local value = " : ""}${sigText.split("  ")[0]}\n${mem.r.length || !isMethod ? "print(value)" : ""}`} /><p className="mt-2 text-xs text-slate-500">Шаблон создан из сигнатуры; подставьте реальные значения.</p></>}
          <SourceFooter studio={studio} date={date} doc={!!mem.s} />
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-4xl px-5 py-10">
        <Head layer="engine" kind="Тип данных" title={d.name} sub={clean(d.summary)} favId={favId} crumbs={[]} chips={d.dp ? <span className="chip chip-red">устарел</span> : undefined} />
        <div className="mt-6"><DocText text={d.description} /></div>
        {groups.filter(([, l]) => l.length).map(([t, l]) => <section key={t}><H>{t} ({l.length})</H><SimpleList base={`/docs/ref/datatype/${d.name}`} items={l.map((x) => ({ n: x.n, s: x.s, extra: x.t }))} /></section>)}
        {d.ops.length > 0 && <><H>Математические операции</H><div className="overflow-x-auto rounded-xl border border-white/10"><table className="w-full text-left text-sm"><thead className="bg-white/5 text-xs uppercase text-slate-400"><tr><th className="p-3">Операция</th><th className="p-3">Операнды</th><th className="p-3">Результат</th><th className="p-3">Описание</th></tr></thead><tbody className="divide-y divide-white/5">{d.ops.map((o, i) => <tr key={i}><td className="p-3 font-mono text-violet-200">{o.op}</td><td className="p-3 font-mono text-xs">{o.a} {o.op} {o.b}</td><td className="p-3 font-mono text-xs text-cyan-200">{o.r}</td><td className="p-3 text-slate-300">{clean(o.s)}</td></tr>)}</tbody></table></div></>}
        <SourceFooter studio={studio} date={date} doc={!!d.summary} />
      </div>
    );
  }

  if (kind === "lib" && a) {
    const lib = getLib(a);
    if (!lib) notFound();
    const layer = lib.layer;
    if (b) {
      const f = [...lib.functions, ...lib.properties].find((x) => x.n === b);
      if (!f) notFound();
      const isFn = lib.functions.includes(f);
      return (
        <div className="mx-auto max-w-4xl px-5 py-10">
          <Head layer={layer} kind={`${lib.name} / ${isFn ? "функция" : "константа"}`} title={f.full} favId={favId} crumbs={[[`/docs/ref/lib/${lib.name}`, lib.name]]} chips={<>{f.dp && <span className="chip chip-red">устарел</span>}{layer === "engine" && <span className="chip chip-amber">Не входит в язык Luau — API Roblox</span>}</>} />
          <div className="mt-6"><MemberBody m={f} known={known} extraId={`lib/${lib.name}/${f.n}`} /></div>
          {isFn && <><H>Синтаксис</H><CodeBlock lineNumbers={false} code={`${f.full}(${f.p.map((p) => p.n).join(", ")})${f.r.length ? `  --> ${f.r.map((r) => r.t).join(", ")}` : ""}`} /><H>Параметры</H><ParamsTable params={f.p} known={known} /><H>Возвращаемое значение</H><ReturnsList rets={f.r} known={known} /></>}
          {!EXTRAS[`lib/${lib.name}/${f.n}`] && <><H>Пример использования</H><CodeBlock code={isFn ? `${f.r.length ? "local result = " : ""}${f.full}(${f.p.map((p) => p.n).join(", ")})` : `print(${f.full})`} /><p className="mt-2 text-xs text-slate-500">Шаблон создан из сигнатуры API; подставьте значения.</p></>}
          <H>Ограничения и особенности</H><ul className="space-y-1 text-sm text-slate-300"><li>{layer === "engine" ? "Библиотека task предоставляется Roblox; в чистом Luau её нет." : "Часть стандартной библиотеки Luau (доступна везде, где доступен Luau)."}</li>{f.tg.length > 0 && <li>Теги: {f.tg.join(", ")}</li>}</ul>
          <SourceFooter studio={studio} date={date} doc={!!f.s} />
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-4xl px-5 py-10">
        <Head layer={layer} kind="Библиотека" title={lib.name} sub={clean(lib.summary)} favId={favId} crumbs={[["/docs?cat=" + encodeURIComponent("Стандартные библиотеки"), "Стандартные библиотеки"]]} />
        <div className="mt-6"><DocText text={lib.description} /></div>
        <H>Функции ({lib.functions.length})</H><SimpleList base={`/docs/ref/lib/${lib.name}`} items={lib.functions.map((f) => ({ n: f.n, s: f.s, extra: `(${f.p.map((p) => p.n).join(", ")})` }))} />
        {lib.properties.length > 0 && <><H>Константы ({lib.properties.length})</H><SimpleList base={`/docs/ref/lib/${lib.name}`} items={lib.properties.map((f) => ({ n: f.n, s: f.s, extra: f.t }))} /></>}
        <SourceFooter studio={studio} date={date} doc />
      </div>
    );
  }

  if (kind === "global" && a) {
    const g = getGlobals().find((x) => x.n === a);
    if (!g) notFound();
    return (
      <div className="mx-auto max-w-4xl px-5 py-10">
        <Head layer={g.layer} kind={g.isFn ? "Глобальная функция" : "Глобальное значение"} title={g.n} favId={favId} crumbs={[["/docs?cat=" + encodeURIComponent("Глобальные функции"), "Глобальные функции"]]} chips={<>{g.dp && <span className="chip chip-red">устарел</span>}{g.layer === "engine" && <span className="chip chip-amber">API Roblox, не язык Luau</span>}</>} />
        <div className="mt-6"><MemberBody m={g} known={known} extraId={`global/${g.n}`} /></div>
        {g.isFn && <><H>Синтаксис</H><CodeBlock lineNumbers={false} code={`${g.n}(${g.p.map((p) => p.n).join(", ")})${g.r.length ? `  --> ${g.r.map((r) => r.t).join(", ")}` : ""}`} /><H>Параметры</H><ParamsTable params={g.p} known={known} /><H>Возвращаемое значение</H><ReturnsList rets={g.r} known={known} /></>}
        <H>Пример использования</H><CodeBlock code={g.isFn ? `${g.r.length ? "local result = " : ""}${g.n}(${g.p.map((p) => p.n).join(", ")})` : `print(${g.n})`} /><p className="mt-2 text-xs text-slate-500">Шаблон создан из сигнатуры; подставьте значения.</p>
        <SourceFooter studio={studio} date={date} doc={!!g.s} />
      </div>
    );
  }
  notFound();
}
