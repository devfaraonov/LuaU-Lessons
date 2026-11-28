"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowRight, BookOpen, Play } from "lucide-react";
import { Highlighted } from "@/components/CodeBlock";

const CODE = `local function greet(player)
    print("Hello, " .. player.Name .. "!")
end

game.Players.PlayerAdded:Connect(greet)`;

function Typing() {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? CODE.length : 0);
  useEffect(() => {
    if (reduce) return;
    let i = 0;
    let hold = 0;
    const t = setInterval(() => {
      if (i < CODE.length) { i++; setN(i); }
      else if (++hold > 70) { i = 0; hold = 0; setN(0); }
    }, 38);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <pre className="code m-0 min-h-[8.6rem] whitespace-pre-wrap p-4 text-[13px]">
      <Highlighted code={CODE.slice(0, n)} />
      <span className="caret" />
    </pre>
  );
}

function Cube({ size = 64, className = "" }: { size?: number; className?: string }) {
  const h = size / 2;
  const face = "absolute inset-0 border border-cyan-300/40 bg-gradient-to-br from-violet-500/30 to-cyan-400/20";
  return (
    <div className={`preserve-3d ${className}`} style={{ width: size, height: size, animation: "orbit 14s linear infinite", transform: "rotateX(-25deg)" }}>
      {[["rotateY(0deg)"], ["rotateY(90deg)"], ["rotateY(180deg)"], ["rotateY(-90deg)"], ["rotateX(90deg)"], ["rotateX(-90deg)"]].map(([t], i) => (
        <div key={i} className={face} style={{ transform: `${t} translateZ(${h}px)` }} />
      ))}
    </div>
  );
}

export default function Hero() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 18 });
  const sy = useSpring(my, { stiffness: 80, damping: 18 });
  const rotY = useTransform(sx, [-1, 1], [-12, 12]);
  const rotX = useTransform(sy, [-1, 1], [9, -9]);

  return (
    <section className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-12 lg:grid-cols-2 lg:pt-20">
      <div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="chip chip-cyan mb-5">Интерактивная академия Luau · настоящий Luau в браузере</motion.div>
        <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl xl:text-6xl">
          {["Освой", "Luau."].map((w, i) => (
            <motion.span key={w} className="mr-3 inline-block" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.12, duration: 0.6 }}>{w}</motion.span>
          ))}
          <br />
          {["Создавай", "собственные", "миры."].map((w, i) => (
            <motion.span key={w} className="grad-text mr-3 inline-block" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + i * 0.12, duration: 0.6 }}>{w}</motion.span>
          ))}
        </h1>
        <motion.p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
          От первых строк кода до создания сложных систем в Roblox. Изучай, практикуйся, экспериментируй и становись настоящим разработчиком.
        </motion.p>
        <motion.div className="mt-8 flex flex-wrap gap-3" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
          <Link href="/learn" className="btn btn-primary text-base"><Play size={17} /> Начать обучение <ArrowRight size={16} /></Link>
          <Link href="/docs" className="btn btn-ghost text-base"><BookOpen size={17} /> Изучить документацию</Link>
        </motion.div>
        <motion.div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
          <span>✔ Без регистрации</span><span>✔ Реальный Luau (WASM)</span><span>✔ Справочник из официального API Dump</span>
        </motion.div>
      </div>

      <div className="perspective relative mx-auto h-[420px] w-full max-w-[560px]" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(((e.clientX - r.left) / r.width) * 2 - 1); my.set(((e.clientY - r.top) / r.height) * 2 - 1); }} onMouseLeave={() => { mx.set(0); my.set(0); }}>
        <motion.div className="preserve-3d absolute inset-0 flex items-center justify-center" style={{ rotateX: rotX, rotateY: rotY }}>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 560 420" fill="none" aria-hidden>
            <defs><linearGradient id="hl" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#8b5cf6" /><stop offset="1" stopColor="#22d3ee" /></linearGradient></defs>
            {["M60 70 C 150 70, 140 150, 230 170", "M500 90 C 420 100, 420 150, 350 175", "M80 350 C 170 330, 170 280, 250 260", "M490 340 C 420 320, 400 290, 350 265"].map((d, i) => (
              <path key={i} d={d} stroke="url(#hl)" strokeWidth="1.6" strokeDasharray="6 8" style={{ animation: `dash ${3 + i}s linear infinite` }} opacity=".7" />
            ))}
          </svg>
          <div className="glass grad-border preserve-3d relative w-[88%] overflow-hidden shadow-2xl shadow-violet-900/50" style={{ transform: "translateZ(40px)" }}>
            <div className="flex items-center gap-2 border-b border-white/10 bg-black/30 px-3 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-2 font-mono text-xs text-slate-400">ServerScriptService.Greeter</span>
              <span className="ml-auto chip chip-green">Script</span>
            </div>
            <Typing />
            <div className="border-t border-white/10 bg-black/40 px-4 py-2 font-mono text-xs text-emerald-300">▶ Output: Hello, Alex!</div>
          </div>
          {[
            { t: "LocalScript", c: "chip-cyan", cls: "left-0 top-6", d: 0 },
            { t: "ModuleScript", c: "chip", cls: "right-0 top-12", d: 1.2 },
            { t: "RemoteEvent", c: "chip-amber", cls: "bottom-8 left-2", d: 2.1 },
            { t: "Instance.new()", c: "chip-green", cls: "bottom-12 right-0", d: 0.7 },
          ].map((b) => (
            <div key={b.t} className={`absolute ${b.cls} animate-float`} style={{ animationDelay: `${b.d}s`, transform: "translateZ(80px)" }}>
              <span className={`chip ${b.c} !px-3 !py-1.5 font-mono text-xs shadow-lg backdrop-blur`}>{b.t}</span>
            </div>
          ))}
          <div className="absolute -bottom-2 left-1/2 hidden sm:block" style={{ transform: "translateZ(100px)" }}><Cube size={56} /></div>
          <div className="absolute -top-2 right-1/4 hidden sm:block" style={{ transform: "translateZ(90px)" }}><Cube size={36} /></div>
        </motion.div>
      </div>
    </section>
  );
}
