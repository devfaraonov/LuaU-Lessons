import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { RESOURCES } from "@/data/misc";

export const metadata: Metadata = { title: "Полезные материалы" };

export default function ResourcesPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="text-4xl font-extrabold text-white">Полезные материалы</h1>
      <p className="mb-8 mt-2 text-slate-400">Официальная документация, инструменты и сообщество. Ссылки ведут на внешние сайты.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {RESOURCES.map((r) => (
          <a key={r.url} href={r.url} target="_blank" rel="noreferrer noopener" className="card card-hover block p-4">
            <div className="mb-1 flex items-center justify-between"><span className="chip">{r.tag}</span><ExternalLink size={14} className="text-slate-500" /></div>
            <h2 className="font-bold text-white">{r.title}</h2><p className="mt-1 text-sm text-slate-400">{r.desc}</p><p className="mt-2 truncate font-mono text-xs text-cyan-300">{r.url}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
