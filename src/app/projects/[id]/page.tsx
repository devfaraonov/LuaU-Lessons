import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectDetail from "@/components/projects/ProjectDetail";
import { PROJECTS, getProject } from "@/data/projects";
import { ALL_LESSONS } from "@/data/course";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: getProject((await params).id)?.title ?? "Проект" };
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const p = getProject((await params).id);
  if (!p) notFound();
  const needs = p.needs.map((n) => {
    if (n.startsWith("projects:")) { const t = getProject(n.slice(9)); return { href: `/projects/${n.slice(9)}`, label: `Проект: ${t?.title ?? n}` }; }
    const l = ALL_LESSONS.find((x) => `${x.module}/${x.slug}` === n);
    return { href: l ? `/learn/${l.module}/${l.slug}` : "/learn", label: l?.title ?? n };
  });
  return <ProjectDetail p={p} needs={needs} />;
}
