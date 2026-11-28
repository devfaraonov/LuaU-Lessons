import type { Metadata } from "next";
import { Errors } from "@/components/pages/Lists";

export const metadata: Metadata = { title: "Ошибки и их решения" };

export default function ErrorsPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="text-4xl font-extrabold text-white">Ошибки и их решения</h1>
      <p className="mb-8 mt-2 text-slate-400">Каталог частых ошибок Luau и Roblox Studio: текст, причина, исправление, плохой и хороший код.</p>
      <Errors />
    </div>
  );
}
