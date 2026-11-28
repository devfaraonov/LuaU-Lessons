import type { Metadata } from "next";
import { FaqList } from "@/components/pages/Lists";

export const metadata: Metadata = { title: "FAQ" };

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-4xl font-extrabold text-white">Частые вопросы</h1>
      <p className="mb-8 mt-2 text-slate-400">Ответы на вопросы новичков.</p>
      <FaqList />
    </div>
  );
}
