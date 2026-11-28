import type { Member, Param, Ret } from "@/lib/api-data";

export const CATEGORIES: { name: string; slug: string; layer: "lang" | "stdlib" | "engine"; desc: string }[] = [
  { name: "Синтаксис Luau", slug: "syntax", layer: "lang", desc: "Ключевые слова и конструкции языка." },
  { name: "Типы данных", slug: "types", layer: "lang", desc: "nil, boolean, number, string, table, function, thread, userdata, buffer." },
  { name: "Операторы", slug: "operators", layer: "lang", desc: "Арифметика, сравнение, логика, .., #, приоритет." },
  { name: "Глобальные функции", slug: "globals", layer: "stdlib", desc: "print, pairs, pcall, setmetatable, typeof и другие." },
  { name: "Стандартные библиотеки", slug: "stdlib", layer: "stdlib", desc: "math, string, table, utf8, bit32, os, buffer, debug, vector и task." },
  { name: "Типы и система типизации", slug: "typing", layer: "lang", desc: "Аннотации, generics, union, refinement." },
  { name: "Метатаблицы", slug: "metatables", layer: "lang", desc: "Метаметоды __index, __call, __add и другие." },
  { name: "Coroutines", slug: "coroutines", layer: "stdlib", desc: "Библиотека coroutine и концепция потоков." },
  { name: "Roblox Services", slug: "services", layer: "engine", desc: "Все сервисы движка (классы с тегом Service)." },
  { name: "Roblox Classes", slug: "classes", layer: "engine", desc: "Классы объектов Roblox." },
  { name: "Roblox Properties", slug: "properties", layer: "engine", desc: "Свойства классов." },
  { name: "Roblox Methods", slug: "methods", layer: "engine", desc: "Методы классов и библиотека task." },
  { name: "Roblox Events", slug: "events", layer: "engine", desc: "События (RBXScriptSignal) классов." },
  { name: "Roblox Enums", slug: "enums", layer: "engine", desc: "Перечисления Enum и их значения." },
  { name: "Roblox Data Types", slug: "datatypes", layer: "engine", desc: "Vector3, CFrame, Color3, UDim2, RaycastParams…" },
  { name: "Callbacks", slug: "callbacks", layer: "engine", desc: "Свойства-колбэки (OnServerInvoke и т. п.) и концепция callback." },
];

export const LAYERS = {
  lang: { label: "Язык Luau", cls: "chip", note: "Часть самого языка — работает в любом Luau." },
  stdlib: { label: "Стандартная библиотека Luau", cls: "chip-cyan", note: "Стандартные библиотеки и глобальные функции Luau." },
  engine: { label: "API Roblox", cls: "chip-amber", note: "Возможности движка Roblox — недоступны в чистом Luau." },
  course: { label: "Урок", cls: "chip-green", note: "" },
} as const;

export const KIND_LABEL: Record<string, string> = { class: "Класс", service: "Сервис", prop: "Свойство", method: "Метод", event: "Событие", callback: "Callback", enum: "Enum", enumitem: "Значение Enum", datatype: "Тип данных", dtctor: "Конструктор", dtconst: "Константа", dtprop: "Свойство", dtmethod: "Метод", lib: "Библиотека", libfn: "Функция", global: "Глобальная", luau: "Luau", lesson: "Урок" };

export const pType = (p: Param) => `${p.n}: ${p.t}${p.d ? ` = ${p.d}` : ""}`;
const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const names = (ps: Param[] = []) => ps.map((p) => p.n).join(", ");

export function memberSignature(cls: string, m: Member, isService: boolean): { syntax: string; example: string } {
  const inst = isService ? cls : lc(cls);
  const get = isService ? `local ${cls} = game:GetService("${cls}")\n` : "";
  const argList = (m.p ?? []).map((p) => p.n);
  switch (m.k) {
    case "method": {
      const ret = m.r && m.r.length ? `local result = ` : "";
      return { syntax: `${inst}:${m.n}(${names(m.p)})${m.r?.length ? `  --> ${m.r.map((r) => r.t).join(", ")}` : ""}`, example: `${get}${ret}${inst}:${m.n}(${argList.join(", ")})` };
    }
    case "event":
      return { syntax: `${inst}.${m.n}:Connect(function(${names(m.p)}) end)`, example: `${get}local connection = ${inst}.${m.n}:Connect(function(${names(m.p)})\n    print("${m.n} fired"${argList.length ? ", " + argList.join(", ") : ""})\nend)\n\n-- позже, когда обработчик больше не нужен:\nconnection:Disconnect()` };
    case "callback":
      return { syntax: `${inst}.${m.n} = function(${names(m.p)}) ${m.r?.length ? "return value " : ""}end`, example: `${get}${inst}.${m.n} = function(${names(m.p)})\n    ${m.r?.length ? "return nil -- верните значение типа " + m.r.map((r) => r.t).join(", ") : "-- ваш код"}\nend` };
    default:
      return { syntax: `${inst}.${m.n}  -- ${m.t ?? "any"}`, example: `${get}print(${inst}.${m.n})${m.tg.includes("ReadOnly") ? "" : `\n${inst}.${m.n} = ${m.t === "boolean" ? "true" : m.t === "number" ? "1" : m.t === "string" ? '"text"' : "value"}`}` };
  }
}

export const retText = (r: Ret[] | undefined) => (r && r.length ? r.map((x) => x.t).join(", ") : "void (ничего)");
