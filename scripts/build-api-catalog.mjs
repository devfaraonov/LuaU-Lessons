#!/usr/bin/env node
/**
 * Автогенерация справочника LuauLab из официальных источников:
 *  - Roblox API Dump (MaximumADHD/Roblox-Client-Tracker) — классы, члены, типы, права, потокобезопасность, enum
 *  - Roblox/creator-docs (content/en-us/reference/engine) — описания, параметры, возвращаемые значения,
 *    библиотеки Luau (math, string, table, task, ...), глобальные функции, типы данных
 *
 * Запуск:   node scripts/build-api-catalog.mjs
 * Свои копии источников:  CREATOR_DOCS_DIR=/path/to/engine API_DUMP=/path/to/API-Dump.json node scripts/build-api-catalog.mjs
 * Результат: data/api/** (читается сервером Next.js во время работы). Править страницы вручную не нужно.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import * as yaml from "js-yaml";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "data", "api");

async function getSources() {
  let engineDir = process.env.CREATOR_DOCS_DIR;
  if (!engineDir) {
    const tmp = path.join(os.tmpdir(), "luaulab-creator-docs");
    if (!fs.existsSync(tmp)) {
      execSync(`git clone --depth 1 --filter=blob:none --sparse https://github.com/Roblox/creator-docs.git ${tmp}`, { stdio: "inherit" });
      execSync("git sparse-checkout set content/en-us/reference/engine", { cwd: tmp, stdio: "inherit" });
    } else {
      execSync("git pull --depth 1", { cwd: tmp, stdio: "inherit" });
    }
    engineDir = path.join(tmp, "content/en-us/reference/engine");
  }
  let dumpPath = process.env.API_DUMP;
  if (!dumpPath) {
    dumpPath = path.join(os.tmpdir(), "luaulab-api-dump.json");
    const res = await fetch("https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/API-Dump.json");
    if (!res.ok) throw new Error("API dump download failed: " + res.status);
    fs.writeFileSync(dumpPath, Buffer.from(await res.arrayBuffer()));
  }
  return { engineDir, dump: JSON.parse(fs.readFileSync(dumpPath, "utf8")) };
}

const clean = (s) => (s || "").replace(/\r/g, "").trim();
function cap(s, n) {
  s = clean(s);
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const i = cut.lastIndexOf("\n\n");
  return (i > n * 0.5 ? cut.slice(0, i) : cut).trim() + " …";
}
const short = (s, n = 170) =>
  clean(s)
    .replace(/`?(Class|Datatype|Enum|Library|Global)\.([\w.:]+)(\(\))?(\|([^`]+))?`?/g, (m, a, b, c, d, e) => e || b.split(/[.:]/).pop())
    .replace(/\s+/g, " ")
    .slice(0, n);
const tname = (t) => (t ? (t.Name === "null" ? "void" : t.Name) : "any");
const writeJson = (p, o) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(o));
};
const readYaml = (p) => yaml.load(fs.readFileSync(p, "utf8"));
const listYaml = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".yaml")) : []);
const dep = (m) => clean(m.deprecation_message);

function paramsFromYaml(ps) {
  return (ps || []).map((p) => ({ n: p.name, t: String(p.type ?? "any"), d: p.default == null ? undefined : String(p.default), s: cap(p.summary, 500) }));
}
function returnsFromYaml(rs) {
  return (rs || []).map((r) => ({ t: String(r.type), s: cap(r.summary, 400) }));
}

async function main() {
  const { engineDir, dump } = await getSources();
  fs.rmSync(OUT, { recursive: true, force: true });
  const index = [];
  const add = (e) => index.push(e);
  const svp = path.join(engineDir, "STUDIO_VERSION");
  const studioVersion = clean(fs.existsSync(svp) ? fs.readFileSync(svp, "utf8") : "");

  /* ---------- Classes ---------- */
  const docClasses = {};
  for (const f of listYaml(path.join(engineDir, "classes"))) {
    const y = readYaml(path.join(engineDir, "classes", f));
    docClasses[y.name] = y;
  }
  const subclasses = {};
  for (const c of dump.Classes) if (c.Superclass && c.Superclass !== "<<<ROOT>>>") (subclasses[c.Superclass] ||= []).push(c.Name);
  let memberTotal = 0;
  const classNames = [];
  for (const c of dump.Classes) {
    const y = docClasses[c.Name];
    const ym = {};
    if (y) for (const k of ["properties", "methods", "events", "callbacks"]) for (const m of y[k] || []) ym[m.name.replace(/^[^.:]+[.:]/, "") + "|" + k] = m;
    const tags = (c.Tags || []).filter((t) => typeof t === "string");
    const isService = tags.includes("Service");
    const members = [];
    for (const m of c.Members || []) {
      const kind = { Property: "prop", Function: "method", Event: "event", Callback: "callback" }[m.MemberType];
      if (!kind) continue;
      const ykey = { prop: "properties", method: "methods", event: "events", callback: "callbacks" }[kind];
      const dm = ym[m.Name + "|" + ykey];
      const mtags = Array.isArray(m.Tags) ? m.Tags.filter((t) => typeof t === "string") : [];
      const sec = typeof m.Security === "string" ? { r: m.Security, w: m.Security } : { r: m.Security?.Read || "None", w: m.Security?.Write || "None" };
      const entry = { n: m.Name, k: kind, tg: mtags, sr: sec.r, sw: sec.w, ts: m.ThreadSafety || undefined, dp: dm ? dep(dm) : mtags.includes("Deprecated") ? "Deprecated" : "", s: dm ? cap(dm.summary, 600) : "", d: dm ? cap(dm.description, 1800) : "", doc: !!dm };
      if (kind === "prop") entry.t = dm?.type ? String(dm.type) : tname(m.ValueType);
      else {
        entry.p = dm?.parameters?.length ? paramsFromYaml(dm.parameters) : (m.Parameters || []).map((p) => ({ n: p.Name, t: tname(p.Type), d: p.Default, s: "" }));
        if (kind === "method" || kind === "callback") entry.r = dm?.returns?.length ? returnsFromYaml(dm.returns) : m.ReturnType && tname(m.ReturnType) !== "void" ? [{ t: tname(m.ReturnType), s: "" }] : [];
      }
      members.push(entry);
      memberTotal++;
      const cat = { prop: "Roblox Properties", method: "Roblox Methods", event: "Roblox Events", callback: "Callbacks" }[kind];
      add({ k: kind, id: `class/${c.Name}/${m.Name}`, n: m.Name, par: c.Name, c: cat, s: short(entry.s, 150), tg: mtags.includes("Deprecated") || entry.dp ? ["dep"] : [], x: [entry.t, ...(entry.p || []).map((p) => p.n + " " + p.t)].filter(Boolean).join(" ").slice(0, 160), lay: "engine" });
    }
    const cls = { name: c.Name, summary: y ? cap(y.summary, 600) : "", description: y ? cap(y.description, 3500) : "", superclass: c.Superclass === "<<<ROOT>>>" ? null : c.Superclass, subclasses: subclasses[c.Name] || [], tags, service: isService, doc: !!y, dp: y ? dep(y) : tags.includes("Deprecated") ? "Deprecated" : "", memoryCategory: y?.memory_category || c.MemoryCategory || "", members };
    writeJson(path.join(OUT, "classes", c.Name + ".json"), cls);
    classNames.push(c.Name);
    add({ k: isService ? "service" : "class", id: `class/${c.Name}`, n: c.Name, c: isService ? "Roblox Services" : "Roblox Classes", s: short(cls.summary), tg: cls.dp || tags.includes("Deprecated") ? ["dep"] : tags.includes("NotCreatable") && !isService ? ["abstract"] : [], x: (c.Superclass || "") + " " + members.length, lay: "engine" });
  }

  /* ---------- Enums ---------- */
  const docEnums = {};
  for (const f of listYaml(path.join(engineDir, "enums"))) {
    const y = readYaml(path.join(engineDir, "enums", f));
    docEnums[y.name] = y;
  }
  for (const e of dump.Enums) {
    const y = docEnums[e.Name];
    const yi = {};
    for (const it of y?.items || []) yi[it.name.replace(/^.*\./, "")] = it;
    const items = e.Items.map((it) => ({ n: it.Name, v: it.Value, s: cap(yi[it.Name]?.summary, 300), dp: yi[it.Name] ? dep(yi[it.Name]) : "" }));
    writeJson(path.join(OUT, "enums", e.Name + ".json"), { name: e.Name, summary: cap(y?.summary, 500), description: cap(y?.description, 2000), dp: y ? dep(y) : "", items, doc: !!y });
    add({ k: "enum", id: `enum/${e.Name}`, n: e.Name, c: "Roblox Enums", s: short(y?.summary), tg: y && dep(y) ? ["dep"] : [], x: items.slice(0, 12).map((i) => i.n).join(" "), lay: "engine" });
    for (const it of items) add({ k: "enumitem", id: `enum/${e.Name}/${it.n}`, n: `${e.Name}.${it.n}`, par: e.Name, c: "Roblox Enums", s: short(it.s) || `Значение ${it.v}`, tg: it.dp ? ["dep"] : [], x: "", lay: "engine" });
  }

  /* ---------- Datatypes ---------- */
  const dtNames = [];
  for (const f of listYaml(path.join(engineDir, "datatypes"))) {
    const y = readYaml(path.join(engineDir, "datatypes", f));
    const mapFn = (m) => ({ n: m.name.replace(/^[^.:]+[.:]/, ""), full: m.name, s: cap(m.summary, 500), d: cap(m.description, 1500), p: paramsFromYaml(m.parameters), r: returnsFromYaml(m.returns), t: m.type ? String(m.type) : undefined, dp: dep(m) });
    const constNames = new Set((y.constants || []).map((c) => c.name));
    const dt = {
      name: y.name, summary: cap(y.summary, 600), description: cap(y.description, 3500), dp: dep(y),
      constructors: (y.constructors || []).map(mapFn), constants: (y.constants || []).map(mapFn),
      properties: (y.properties || []).filter((p) => !constNames.has(p.name)).map(mapFn),
      methods: (y.methods || []).map(mapFn), functions: (y.functions || []).map(mapFn),
      ops: (y.math_operations || []).map((o) => ({ op: o.operation, a: o.type_a, b: o.type_b, r: o.return_type, s: cap(o.summary, 300) })),
    };
    writeJson(path.join(OUT, "datatypes", y.name + ".json"), dt);
    dtNames.push(y.name);
    add({ k: "datatype", id: `datatype/${y.name}`, n: y.name, c: "Roblox Data Types", s: short(dt.summary), tg: dt.dp ? ["dep"] : [], x: "", lay: "engine" });
    for (const [list, kind] of [[dt.constructors, "ctor"], [dt.constants, "const"], [dt.properties, "prop"], [dt.methods, "method"], [dt.functions, "method"]])
      for (const m of list) add({ k: "dt" + kind, id: `datatype/${y.name}/${m.n}`, n: m.full || `${y.name}.${m.n}`, par: y.name, c: "Roblox Data Types", s: short(m.s, 150), tg: m.dp ? ["dep"] : [], x: m.p.map((p) => p.n + " " + p.t).join(" "), lay: "engine" });
  }

  /* ---------- Libraries (Luau stdlib + task/debug/buffer/vector) ---------- */
  const libs = [];
  const LIB_LAYER = { coroutine: "stdlib", math: "stdlib", string: "stdlib", table: "stdlib", utf8: "stdlib", bit32: "stdlib", os: "stdlib", buffer: "stdlib", debug: "stdlib", vector: "stdlib", task: "engine" };
  for (const f of listYaml(path.join(engineDir, "libraries"))) {
    const y = readYaml(path.join(engineDir, "libraries", f));
    const lib = y.name;
    const mapFn = (m) => ({ n: m.name.replace(/^[^.:]+[.:]/, ""), full: m.name, s: cap(m.summary, 500), d: cap(m.description, 2200), p: paramsFromYaml(m.parameters), r: returnsFromYaml(m.returns), t: m.type ? String(m.type) : undefined, dp: dep(m), tg: m.tags || [] });
    const out = { name: lib, layer: LIB_LAYER[lib] || "engine", summary: cap(y.summary, 600), description: cap(y.description, 3500), functions: (y.functions || []).map(mapFn), properties: (y.properties || []).map(mapFn) };
    writeJson(path.join(OUT, "libs", lib + ".json"), out);
    libs.push(lib);
    add({ k: "lib", id: `lib/${lib}`, n: lib, c: "Стандартные библиотеки", s: short(out.summary), tg: [], x: "", lay: out.layer });
    for (const m of [...out.functions, ...out.properties]) add({ k: "libfn", id: `lib/${lib}/${m.n}`, n: m.full, par: lib, c: lib === "task" ? "Roblox Methods" : "Стандартные библиотеки", s: short(m.s, 150), tg: m.dp ? ["dep"] : [], x: m.p.map((p) => p.n + " " + p.t).join(" "), lay: out.layer });
  }

  /* ---------- Globals ---------- */
  const globals = [];
  for (const [file, layer] of [["LuaGlobals.yaml", "stdlib"], ["RobloxGlobals.yaml", "engine"]]) {
    const y = readYaml(path.join(engineDir, "globals", file));
    for (const m of [...(y.functions || []), ...(y.properties || [])]) {
      const g = { n: m.name, layer, isFn: (y.functions || []).includes(m), s: cap(m.summary, 500), d: cap(m.description, 2200), p: paramsFromYaml(m.parameters), r: returnsFromYaml(m.returns), t: m.type ? String(m.type) : undefined, dp: dep(m), tg: m.tags || [] };
      globals.push(g);
      add({ k: "global", id: `global/${m.name}`, n: m.name, c: "Глобальные функции", s: short(g.s, 150), tg: g.dp ? ["dep"] : [], x: g.p.map((p) => p.n + " " + p.t).join(" "), lay: layer });
    }
  }
  writeJson(path.join(OUT, "globals.json"), globals);

  const meta = {
    generatedAt: new Date().toISOString(),
    studioVersion,
    dumpVersion: dump.Version,
    counts: { classes: classNames.length, services: index.filter((e) => e.k === "service").length, members: memberTotal, enums: dump.Enums.length, datatypes: dtNames.length, libraries: libs.length, globals: globals.length, entries: index.length },
    sources: ["https://github.com/MaximumADHD/Roblox-Client-Tracker (API-Dump.json)", "https://github.com/Roblox/creator-docs (content/en-us/reference/engine)", "https://create.roblox.com/docs/reference/engine"],
  };
  writeJson(path.join(OUT, "meta.json"), meta);
  writeJson(path.join(OUT, "index.json"), index);
  writeJson(path.join(OUT, "names.json"), { classes: classNames, datatypes: dtNames, libs });
  console.log("OK", meta.counts);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
