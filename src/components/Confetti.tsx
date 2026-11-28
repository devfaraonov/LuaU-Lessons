"use client";
import { useMemo } from "react";

const COLORS = ["#8b5cf6", "#22d3ee", "#60a5fa", "#f472b6", "#fbbf24", "#34d399"];

/** Взрыв конфетти: меняйте key, чтобы запустить заново. */
export default function Confetti({ count = 44 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const r = 90 + Math.random() * 170;
        return { dx: Math.cos(a) * r, dy: Math.sin(a) * r - 40, rot: Math.random() * 720 - 360, c: COLORS[i % COLORS.length], w: 5 + Math.random() * 6, d: 0.9 + Math.random() * 0.7 };
      }),
    [count],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-[2px]"
          style={{ width: p.w, height: p.w * 1.6, background: p.c, ["--dx" as string]: `${p.dx}px`, ["--dy" as string]: `${p.dy}px`, ["--rot" as string]: `${p.rot}deg`, animation: `confetti ${p.d}s cubic-bezier(.2,.8,.3,1) forwards` }}
        />
      ))}
    </div>
  );
}
