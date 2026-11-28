"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { Plus, Send, Trash2, Zap } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";

const Box = ({ children, code }: { children: ReactNode; code?: string }) => (
  <div className="grid gap-5 lg:grid-cols-2"><div className="card p-5">{children}</div>{code && <CodeBlock code={code} title="Luau" />}</div>
);
const Num = ({ label, v, set, min, max, step = 1 }: { label: string; v: number; set: (n: number) => void; min: number; max: number; step?: number }) => (
  <label className="mb-3 block text-sm text-slate-300"><div className="mb-1 flex justify-between"><span>{label}</span><b className="font-mono text-cyan-300">{v}</b></div><input type="range" className="w-full accent-violet-500" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} /></label>
);

function VariableDemo() {
  const [speed, setSpeed] = useState(16);
  const [bonus, setBonus] = useState(8);
  return <Box code={`local speed = ${speed}\nlocal bonus = ${bonus}\nspeed += bonus\nprint(speed) --> ${speed + bonus}`}><Num label="speed" v={speed} set={setSpeed} min={0} max={50} /><Num label="bonus" v={bonus} set={setBonus} min={0} max={30} /><div className="rounded-xl bg-black/30 p-4 font-mono text-sm text-emerald-300">▶ Output: {speed + bonus}</div></Box>;
}
function ConditionDemo() {
  const [age, setAge] = useState(16);
  const branch = age >= 18 ? 0 : age >= 13 ? 1 : 2;
  return <Box code={`local age = ${age}\nif age >= 18 then\n    print("Adult")\nelseif age >= 13 then\n    print("Teen")\nelse\n    print("Child")\nend`}><Num label="age" v={age} set={setAge} min={0} max={40} />{["age >= 18 → Adult", "age >= 13 → Teen", "else → Child"].map((t, i) => <motion.div key={t} animate={{ scale: branch === i ? 1.03 : 1, opacity: branch === i ? 1 : 0.4 }} className={`mb-2 rounded-xl border p-3 text-sm ${branch === i ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-100" : "border-white/10"}`}>{t}</motion.div>)}</Box>;
}
function LoopDemo() {
  const [a, setA] = useState(1), [b, setB] = useState(8), [s, setS] = useState(1);
  const vals = useMemo(() => { const o: number[] = []; for (let i = a; s > 0 ? i <= b : i >= b; i += s) { o.push(i); if (o.length > 40) break; } return o; }, [a, b, s]);
  return <Box code={`for i = ${a}, ${b}${s !== 1 ? ", " + s : ""} do\n    print(i)\nend\n--> ${vals.length} итераций`}><Num label="начало" v={a} set={setA} min={-5} max={20} /><Num label="конец" v={b} set={setB} min={-5} max={30} /><Num label="шаг" v={s} set={(n) => setS(n || 1)} min={-5} max={5} /><div className="flex min-h-[60px] flex-wrap gap-2">{vals.map((v, i) => <motion.span key={i + ":" + v} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.04 }} className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 px-2 font-mono text-sm text-white">{v}</motion.span>)}{!vals.length && <span className="text-sm text-slate-500">Цикл не выполнится ни разу</span>}</div></Box>;
}
function ArrayDemo() {
  const [arr, setArr] = useState(["sword", "shield"]);
  const [v, setV] = useState("potion");
  return <Box code={`local items = {${arr.map((x) => `"${x}"`).join(", ")}}\nprint(#items) --> ${arr.length}\nprint(items[1]) --> ${arr[0] ?? "nil"}`}><div className="mb-3 flex gap-2"><input className="input" value={v} onChange={(e) => setV(e.target.value)} aria-label="Новый элемент" /><button className="btn btn-primary btn-sm" onClick={() => v && setArr([...arr, v])}><Plus size={14} />insert</button><button className="btn btn-ghost btn-sm" onClick={() => setArr(arr.slice(0, -1))}><Trash2 size={14} />remove</button></div><div className="flex flex-wrap gap-2"><AnimatePresence>{arr.map((x, i) => <motion.div layout key={i + x} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center"><div className="text-[10px] text-cyan-300">[{i + 1}]</div><div className="font-mono text-sm text-white">{x}</div></motion.div>)}</AnimatePresence></div></Box>;
}
function TableDemo() {
  const [t, setT] = useState<Record<string, string>>({ name: "Alex", level: "5" });
  const [k, setK] = useState(""), [v, setV] = useState("");
  return <Box code={`local player = {\n${Object.entries(t).map(([a, b]) => `    ${a} = ${/^\d+$/.test(b) ? b : `"${b}"`},`).join("\n")}\n}\nfor key, value in pairs(player) do\n    print(key, value)\nend`}><div className="mb-3 grid grid-cols-[1fr_1fr_auto] gap-2"><input className="input" placeholder="ключ" value={k} onChange={(e) => setK(e.target.value.replace(/\W/g, ""))} aria-label="Ключ" /><input className="input" placeholder="значение" value={v} onChange={(e) => setV(e.target.value)} aria-label="Значение" /><button className="btn btn-primary btn-sm" onClick={() => k && setT({ ...t, [k]: v })}>set</button></div>{Object.entries(t).map(([a, b]) => <div key={a} className="mb-1 flex items-center justify-between rounded-lg bg-white/5 px-3 py-1.5 font-mono text-sm"><span className="text-violet-300">{a}</span><span className="text-slate-200">{b}</span><button aria-label={`Удалить ${a}`} className="text-red-300" onClick={() => { const n = { ...t }; delete n[a]; setT(n); }}>= nil</button></div>)}</Box>;
}
function FunctionDemo() {
  const [a, setA] = useState(3), [b, setB] = useState(4);
  const [calls, setCalls] = useState(0);
  return <Box code={`local function add(a, b)\n    return a + b\nend\n\nlocal result = add(${a}, ${b})\nprint(result) --> ${a + b}`}><Num label="a" v={a} set={setA} min={-10} max={20} /><Num label="b" v={b} set={setB} min={-10} max={20} /><button className="btn btn-primary btn-sm" onClick={() => setCalls((c) => c + 1)}>Вызвать add({a}, {b})</button><div className="mt-4 flex items-center gap-3 font-mono text-sm"><span className="rounded-lg bg-white/5 px-3 py-2">{a}, {b}</span><motion.span key={calls} animate={{ x: [0, 20, 0] }} className="text-cyan-300">→ add →</motion.span><motion.span key={"r" + calls} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="rounded-lg bg-emerald-500/20 px-3 py-2 text-emerald-300">{a + b}</motion.span></div><div className="mt-2 text-xs text-slate-500">Вызовов: {calls}</div></Box>;
}
function EventDemo() {
  const [handlers, setHandlers] = useState<number[]>([1]);
  const [log, setLog] = useState<string[]>([]);
  const [n, setN] = useState(1);
  return <Box code={`local event = Instance.new("BindableEvent")\n${handlers.map((h) => `local c${h} = event.Event:Connect(function(x) print("handler ${h}", x) end)`).join("\n")}\nevent:Fire(${n})`}><div className="mb-3 flex flex-wrap gap-2"><button className="btn btn-ghost btn-sm" onClick={() => setHandlers([...handlers, (handlers.at(-1) ?? 0) + 1])}>+ Connect</button><button className="btn btn-ghost btn-sm" onClick={() => setHandlers(handlers.slice(0, -1))}>Disconnect</button><button className="btn btn-primary btn-sm" onClick={() => { setLog((l) => [...handlers.map((h) => `handler ${h} получил ${n}`), ...l].slice(0, 8)); setN(n + 1); }}><Zap size={14} />Fire({n})</button></div><div className="mb-2 text-xs text-slate-400">Подключено обработчиков: {handlers.length}</div><div className="min-h-[100px] rounded-xl bg-black/30 p-3 font-mono text-xs text-emerald-300">{log.length ? log.map((l, i) => <div key={i}>▶ {l}</div>) : <span className="text-slate-600">Нажмите Fire…</span>}</div></Box>;
}
function ClientServerDemo() {
  const [coins, setCoins] = useState(50);
  const [secure, setSecure] = useState(true);
  const [msg, setMsg] = useState("");
  const [pkt, setPkt] = useState(0);
  const send = (amount: number) => {
    setPkt((p) => p + 1);
    setTimeout(() => {
      if (secure && amount > 100) setMsg(`Сервер ОТКЛОНИЛ запрос на +${amount}: превышает допустимое`);
      else { setCoins((c) => c + amount); setMsg(`Сервер принял +${amount}`); }
    }, 700);
  };
  return <Box code={secure ? `remote.OnServerEvent:Connect(function(player, amount)\n    if typeof(amount) ~= "number" then return end\n    if amount < 1 or amount > 100 then return end -- валидация\n    coins.Value += amount\nend)` : `remote.OnServerEvent:Connect(function(player, amount)\n    coins.Value += amount -- ОПАСНО: клиенту доверяют!\nend)`}><label className="mb-3 flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={secure} onChange={(e) => setSecure(e.target.checked)} />Серверная валидация включена</label><div className="relative mb-4 flex items-center justify-between rounded-xl bg-black/30 p-4 text-sm"><div className="text-center"><div className="text-2xl">🖥️</div>Клиент</div><div className="relative h-1 flex-1 mx-4 bg-white/10"><motion.div key={pkt} initial={{ left: 0, opacity: pkt ? 1 : 0 }} animate={{ left: "100%", opacity: 0 }} transition={{ duration: 0.7 }} className="absolute -top-2 h-5 w-5 rounded-full bg-cyan-400 shadow-lg shadow-cyan-400/50" /></div><div className="text-center"><div className="text-2xl">🗄️</div>Сервер<br /><b className="text-amber-300">{coins} монет</b></div></div><div className="flex flex-wrap gap-2"><button className="btn btn-primary btn-sm" onClick={() => send(10)}><Send size={14} />FireServer(10)</button><button className="btn btn-ghost btn-sm !border-red-400/40 !text-red-300" onClick={() => send(9999)}>Читер: FireServer(9999)</button></div><div className="mt-3 min-h-[1.5rem] text-sm text-slate-300">{msg}</div></Box>;
}
function InstanceDemo() {
  const [cls, setCls] = useState("Part");
  const [name, setName] = useState("Door");
  const [items, setItems] = useState<{ c: string; n: string }[]>([]);
  return <Box code={`local obj = Instance.new("${cls}")\nobj.Name = "${name}"\nobj.Parent = workspace`}><div className="mb-3 grid grid-cols-[1fr_1fr_auto] gap-2"><select className="input" value={cls} onChange={(e) => setCls(e.target.value)} aria-label="Класс">{["Part", "Model", "Folder", "Sound", "PointLight", "IntValue"].map((c) => <option key={c}>{c}</option>)}</select><input className="input" value={name} onChange={(e) => setName(e.target.value)} aria-label="Имя" /><button className="btn btn-primary btn-sm" onClick={() => setItems([...items, { c: cls, n: name }])}>Создать</button></div><div className="rounded-xl bg-black/30 p-3 font-mono text-sm"><div className="text-slate-300">▾ Workspace</div><AnimatePresence>{items.map((i, k) => <motion.div key={k} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="ml-5 text-slate-200">▸ {i.n} <span className="text-xs text-cyan-300">({i.c})</span></motion.div>)}</AnimatePresence>{!items.length && <div className="ml-5 text-slate-600">пусто</div>}</div></Box>;
}
function TweenDemo() {
  const [time, setTime] = useState(1.5);
  const [ease, setEase] = useState<"easeInOut" | "linear" | "circOut" | "backOut">("easeInOut");
  const c = useAnimationControls();
  const pos = useRef(false);
  const play = async () => { pos.current = !pos.current; await c.start({ x: pos.current ? 240 : 0, rotate: pos.current ? 180 : 0, transition: { duration: time, ease } }); };
  return <Box code={`local info = TweenInfo.new(${time}, Enum.EasingStyle.${{ easeInOut: "Quad", linear: "Linear", circOut: "Circular", backOut: "Back" }[ease]})\nlocal tween = TweenService:Create(part, info, {\n    Position = Vector3.new(${pos.current ? 0 : 60}, 5, 0),\n})\ntween:Play()`}><Num label="Время (с)" v={time} set={setTime} min={0.2} max={4} step={0.1} /><select className="input mb-3" value={ease} onChange={(e) => setEase(e.target.value as typeof ease)} aria-label="Easing"><option value="easeInOut">Quad</option><option value="linear">Linear</option><option value="circOut">Circular</option><option value="backOut">Back</option></select><div className="relative mb-3 h-20 rounded-xl bg-black/30"><motion.div animate={c} className="absolute left-3 top-3 h-14 w-14 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-lg shadow-violet-500/40" /></div><button className="btn btn-primary btn-sm" onClick={play}>tween:Play()</button></Box>;
}
function VectorDemo() {
  const [ax, setAx] = useState(40), [az, setAz] = useState(10), [bx, setBx] = useState(15), [bz, setBz] = useState(35);
  const mag = (x: number, z: number) => Math.hypot(x, z).toFixed(2);
  const dot = ax * bx + az * bz;
  const S = 2.2, O = 20;
  return <Box code={`local a = Vector3.new(${ax}, 0, ${az})\nlocal b = Vector3.new(${bx}, 0, ${bz})\nprint(a.Magnitude)   --> ${mag(ax, az)}\nprint((a + b))       --> ${ax + bx}, 0, ${az + bz}\nprint(a:Dot(b))      --> ${dot}\nprint((b - a).Magnitude) --> ${mag(bx - ax, bz - az)}`}><div className="grid grid-cols-2 gap-x-4"><Num label="a.X" v={ax} set={setAx} min={0} max={60} /><Num label="a.Z" v={az} set={setAz} min={0} max={60} /><Num label="b.X" v={bx} set={setBx} min={0} max={60} /><Num label="b.Z" v={bz} set={setBz} min={0} max={60} /></div><svg viewBox="0 0 160 160" className="w-full max-w-xs rounded-xl bg-black/30"><defs><marker id="ar" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6z" fill="#a78bfa" /></marker></defs><line x1={O} y1={O} x2={O + ax * S} y2={O + az * S} stroke="#a78bfa" strokeWidth="2" markerEnd="url(#ar)" /><line x1={O} y1={O} x2={O + bx * S} y2={O + bz * S} stroke="#22d3ee" strokeWidth="2" /><line x1={O + ax * S} y1={O + az * S} x2={O + bx * S} y2={O + bz * S} stroke="#fbbf24" strokeDasharray="4 3" /><circle cx={O} cy={O} r="3" fill="#fff" /><text x="100" y="150" fontSize="8" fill="#94a3b8">|b−a| = {mag(bx - ax, bz - az)}</text></svg></Box>;
}
function RaycastDemo() {
  const [angle, setAngle] = useState(35);
  const [len, setLen] = useState(220);
  const wall = { x1: 200, y1: 20, x2: 200, y2: 180 };
  const ox = 30, oy = 100, rad = (angle * Math.PI) / 180;
  const dx = Math.cos(rad) * len, dy = Math.sin(rad) * len;
  const t = (wall.x1 - ox) / (dx || 1e-9);
  const hy = oy + dy * t;
  const hit = t > 0 && t <= 1 && hy >= wall.y1 && hy <= wall.y2;
  const ex = hit ? wall.x1 : ox + dx, ey = hit ? hy : oy + dy;
  return <Box code={`local origin = Vector3.new(30, 100, 0)\nlocal direction = Vector3.new(${dx.toFixed(0)}, ${dy.toFixed(0)}, 0)\nlocal result = workspace:Raycast(origin, direction)\nif result then\n    print("Hit", result.Position) --> ${hit ? `${wall.x1}, ${hy.toFixed(0)}` : "—"}\nelse\n    print("Ничего не задето")\nend`}><Num label="Угол (°)" v={angle} set={setAngle} min={-60} max={60} /><Num label="Длина луча" v={len} set={setLen} min={50} max={300} /><svg viewBox="0 0 260 200" className="w-full rounded-xl bg-black/30"><line {...wall} stroke="#f87171" strokeWidth="6" strokeLinecap="round" /><motion.line x1={ox} y1={oy} animate={{ x2: ex, y2: ey }} stroke={hit ? "#34d399" : "#a78bfa"} strokeWidth="2" strokeDasharray="5 3" /><circle cx={ox} cy={oy} r="5" fill="#fff" />{hit && <motion.circle animate={{ cx: ex, cy: ey }} r="6" fill="#34d399" />}</svg><div className={`mt-2 text-sm ${hit ? "text-emerald-300" : "text-slate-400"}`}>{hit ? `Попадание: Position = (${wall.x1}, ${hy.toFixed(0)})` : "Луч не достигает стены → result = nil"}</div></Box>;
}

const DEMOS: [string, string, () => ReactNode][] = [
  ["Переменные", "Меняйте значения и смотрите результат", () => <VariableDemo />],
  ["Условия", "Какая ветка if выполнится?", () => <ConditionDemo />],
  ["Циклы", "Визуализация числового for", () => <LoopDemo />],
  ["Массивы", "insert, remove и индексы с 1", () => <ArrayDemo />],
  ["Таблицы", "Словарь: ключи и значения", () => <TableDemo />],
  ["Функции", "Вызов функции и возвращаемое значение", () => <FunctionDemo />],
  ["События", "Connect, Disconnect, Fire", () => <EventDemo />],
  ["Клиент-сервер", "RemoteEvent и валидация", () => <ClientServerDemo />],
  ["Instance", "Instance.new и дерево объектов", () => <InstanceDemo />],
  ["TweenService", "Время и стиль анимации", () => <TweenDemo />],
  ["Vector3", "Длина, сумма, скалярное произведение", () => <VectorDemo />],
  ["Raycast", "Луч и попадание", () => <RaycastDemo />],
];

export default function Demos() {
  const [i, setI] = useState(0);
  useEffect(() => { const h = Number(location.hash.slice(1)); if (h >= 1 && h <= DEMOS.length) setI(h - 1); }, []);
  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="tablist">{DEMOS.map(([t], k) => <button key={t} role="tab" aria-selected={i === k} onClick={() => { setI(k); history.replaceState(null, "", `#${k + 1}`); }} className={`btn btn-sm ${i === k ? "btn-primary" : "btn-ghost"}`}>{t}</button>)}</div>
      <AnimatePresence mode="wait"><motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><h2 className="text-xl font-bold text-white">{DEMOS[i][0]}</h2><p className="mb-4 text-sm text-slate-400">{DEMOS[i][1]}</p>{DEMOS[i][2]()}</motion.div></AnimatePresence>
      <p className="mt-6 text-xs text-slate-500">Демонстрации — визуальные модели на JavaScript для наглядности (не запускают Luau). Настоящий Luau запускается в разделе «Практика».</p>
    </div>
  );
}
