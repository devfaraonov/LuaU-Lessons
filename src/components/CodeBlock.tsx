"use client";
import { memo, useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { tokenize } from "@/lib/highlight";

export function Highlighted({ code }: { code: string }) {
  const toks = useMemo(() => tokenize(code), [code]);
  return (
    <>
      {toks.map((t, i) => (t.t === "ws" ? t.v : <span key={i} className={`tk-${t.t}`}>{t.v}</span>))}
    </>
  );
}

function CodeBlock({ code, title, lineNumbers = true, className = "", maxHeight }: { code: string; title?: string; lineNumbers?: boolean; className?: string; maxHeight?: string }) {
  const [copied, setCopied] = useState(false);
  const clean = code.replace(/\n$/, "");
  const lines = clean.split("\n").length;
  return (
    <div className={`overflow-hidden rounded-xl border border-[rgba(139,160,255,0.16)] bg-[#060a15] shadow-lg shadow-black/30 ${className}`}>
      <div className="flex items-center justify-between border-b border-[rgba(139,160,255,0.12)] bg-[#0b1122] px-3 py-1.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-2 font-mono text-xs text-slate-400">{title ?? "script.luau"}</span>
        </div>
        <button
          type="button"
          aria-label="Копировать код"
          onClick={() => {
            navigator.clipboard?.writeText(clean).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1400);
            });
          }}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
          {copied ? "Скопировано" : "Копировать"}
        </button>
      </div>
      <div className="overflow-auto" style={{ maxHeight }}>
        <pre className="code m-0 flex min-w-full p-3">
          {lineNumbers && (
            <span aria-hidden className="select-none pr-4 text-right text-slate-600">
              {Array.from({ length: lines }, (_, i) => (
                <span key={i} className="block">{i + 1}</span>
              ))}
            </span>
          )}
          <code className="block flex-1 whitespace-pre text-slate-200">
            <Highlighted code={clean} />
          </code>
        </pre>
      </div>
    </div>
  );
}
export default memo(CodeBlock);
