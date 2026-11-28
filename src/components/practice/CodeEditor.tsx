"use client";
import { useEffect, useState } from "react";
import Editor, { loader } from "@monaco-editor/react";
import { registerLuau } from "@/lib/luau-monaco";

export default function CodeEditor({ value, onChange, onRun, height = 360 }: { value: string; onChange: (v: string) => void; onRun?: () => void; height?: number }) {
  const [state, setState] = useState<"loading" | "ready" | "fail">("loading");
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => alive && setState((s) => (s === "loading" ? "fail" : s)), 12000);
    loader.init().then(() => alive && setState("ready")).catch(() => alive && setState("fail"));
    return () => { alive = false; clearTimeout(t); };
  }, []);

  if (state === "fail")
    return (
      <div>
        <div className="mb-1 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">Monaco Editor не загрузился (нужен доступ к CDN). Включён резервный редактор без подсветки.</div>
        <textarea aria-label="Редактор кода" spellCheck={false} value={value} onChange={(e) => onChange(e.target.value)} style={{ height }} className="code w-full resize-y rounded-xl border border-white/10 bg-[#060a15] p-3 text-slate-200 outline-none focus:border-violet-400"
          onKeyDown={(e) => { if (e.key === "Tab") { e.preventDefault(); const t = e.currentTarget; const s = t.selectionStart; onChange(value.slice(0, s) + "    " + value.slice(t.selectionEnd)); requestAnimationFrame(() => (t.selectionStart = t.selectionEnd = s + 4)); } if ((e.ctrlKey || e.metaKey) && e.key === "Enter") onRun?.(); }} />
      </div>
    );
  if (state === "loading") return <div className="skeleton" style={{ height }} aria-busy="true" aria-label="Загрузка редактора" />;
  return (
    <div className="overflow-hidden rounded-xl border border-white/10" style={{ height }}>
      <Editor
        height="100%" language="luau" theme="luaulab" value={value} onChange={(v) => onChange(v ?? "")}
        beforeMount={(m) => registerLuau(m)}
        onMount={(ed, m) => ed.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.Enter, () => onRun?.())}
        options={{ fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false, automaticLayout: true, tabSize: 4, insertSpaces: true, lineNumbers: "on", wordWrap: "on", padding: { top: 10 }, fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", quickSuggestions: true, suggestOnTriggerCharacters: true, autoIndent: "full", formatOnType: true, bracketPairColorization: { enabled: true } }}
        loading={<div className="skeleton h-full" />}
      />
    </div>
  );
}
