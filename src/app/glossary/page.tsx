import type { Metadata } from "next";
import { Glossary } from "@/components/pages/Lists";

export const metadata: Metadata = { title: "Словарь терминов" };

export default function GlossaryPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="text-4xl font-extrabold text-white">Словарь терминов</h1>
      <p className="mb-8 mt-2 text-slate-400">Программирование простыми словами: от «переменной» до «репликации».</p>
      <Glossary />
    </div>
  );
}
