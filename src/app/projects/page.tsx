import type { Metadata } from "next";
import ProjectsGrid from "@/components/projects/ProjectsGrid";
import { PROJECTS } from "@/data/projects";

export const metadata: Metadata = { title: "Практические проекты" };

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <h1 className="text-4xl font-extrabold text-white">Практические проекты</h1>
      <p className="mb-8 mt-2 max-w-3xl text-slate-400">{PROJECTS.length} проектов: от кликера до финальных систем, объединяющих множество тем курса. У каждого — этапы, код, чек-лист и результат.</p>
      <ProjectsGrid />
    </div>
  );
}
