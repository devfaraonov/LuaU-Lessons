import type { Metadata } from "next";
import Demos from "@/components/demos/Demos";

export const metadata: Metadata = { title: "Попробуй сам" };

export default function DemosPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-4xl font-extrabold text-white">Попробуй сам</h1>
      <p className="mb-8 mt-2 max-w-3xl text-slate-400">Двенадцать интерактивных демонстраций: меняйте значения, нажимайте кнопки и сразу видите, как это работает.</p>
      <Demos />
    </div>
  );
}
