import Link from "next/link";
import CodeBlock from "@/components/CodeBlock";

/** Ссылка из синтаксиса creator-docs (`Class.Players.PlayerAdded`, `Datatype.Vector3.new()` …) в наш маршрут. */
function refToHref(raw: string): string | null {
  const m = raw.match(/^(Class|Datatype|Enum|Library|Global)\.(.+?)(\(\))?$/);
  if (!m) return null;
  const parts = m[2].split(/[.:]/).filter(Boolean);
  const kind = { Class: "class", Datatype: "datatype", Enum: "enum", Library: "lib", Global: "global" }[m[1]]!;
  if (kind === "global") return `/docs/ref/global/${parts[parts.length - 1]}`;
  return `/docs/ref/${kind}/${parts.map(encodeURIComponent).join("/")}`;
}

function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("`")) {
          const body = p.slice(1, -1);
          const [ref, label] = body.split("|");
          const href = refToHref(ref);
          const shown = label ?? (href ? ref.replace(/^(Class|Datatype|Enum|Library|Global)\./, "") : body);
          return href ? <Link key={i} href={href} className="inline-code !text-cyan-200 hover:!bg-cyan-500/20">{shown}</Link> : <code key={i} className="inline-code">{shown}</code>;
        }
        if (p.startsWith("[")) {
          const mm = p.match(/^\[([^\]]+)\]\(([^)]+)\)/);
          if (!mm) return <span key={i}>{p}</span>;
          return /^https?:/.test(mm[2]) ? <a key={i} href={mm[2]} target="_blank" rel="noreferrer noopener">{mm[1]}</a> : <span key={i}>{mm[1]}</span>;
        }
        if (p.startsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

export default function DocText({ text }: { text: string }) {
  if (!text) return null;
  const blocks = text.split(/(```[\s\S]*?```)/g).filter((b) => b.trim());
  return (
    <div className="prose-luau">
      {blocks.map((b, i) => {
        if (b.startsWith("```")) {
          const code = b.replace(/^```\w*\n?/, "").replace(/```$/, "");
          return <CodeBlock key={i} code={code.replace(/\t/g, "    ")} lineNumbers={false} className="my-3" />;
        }
        return b.split(/\n{2,}/).map((para, k) => {
          const lines = para.split("\n");
          if (lines.every((l) => /^\s*[-*] /.test(l))) return <ul key={`${i}-${k}`}>{lines.map((l, j) => <li key={j}><Inline text={l.replace(/^\s*[-*] /, "")} /></li>)}</ul>;
          return <p key={`${i}-${k}`}><Inline text={para.replace(/\n/g, " ")} /></p>;
        });
      })}
    </div>
  );
}
