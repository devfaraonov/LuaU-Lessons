import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/learn/Learn";
import { ALL_LESSONS, getLesson, getModule, lessonId } from "@/data/course";
import { getTask } from "@/data/practice";
import { LUAU_DOCS } from "@/data/luauDocs";

export function generateStaticParams() {
  return ALL_LESSONS.map((l) => ({ module: l.module, lesson: l.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ module: string; lesson: string }> }): Promise<Metadata> {
  const p = await params;
  const l = getLesson(p.module, p.lesson);
  return { title: l?.title ?? "Урок", description: l?.summary };
}

function resolve(r: string) {
  const i = r.indexOf(":");
  const kind = r.slice(0, i);
  const id = r.slice(i + 1);
  if (kind === "learn") {
    const l = ALL_LESSONS.find((x) => lessonId(x) === id);
    return l ? { href: `/learn/${l.module}/${l.slug}`, label: `Урок: ${l.title}`, kind } : null;
  }
  const parts = id.split("/");
  if (parts[0] === "luau") {
    const d = LUAU_DOCS.find((x) => x.slug === parts[1]);
    return { href: `/docs/ref/${id}`, label: d ? d.title : parts[1], kind };
  }
  const label = parts[0] === "lib" || parts[0] === "class" || parts[0] === "datatype" || parts[0] === "enum" ? parts.slice(1).join(parts[0] === "class" ? ":" : ".") : parts.slice(1).join(".");
  return { href: `/docs/ref/${id}`, label, kind };
}

export default async function LessonPage({ params }: { params: Promise<{ module: string; lesson: string }> }) {
  const p = await params;
  const lesson = getLesson(p.module, p.lesson);
  const mod = getModule(p.module);
  if (!lesson || !mod) notFound();
  const i = ALL_LESSONS.indexOf(lesson);
  const pv = ALL_LESSONS[i - 1];
  const nx = ALL_LESSONS[i + 1];
  const task = lesson.task.practice ? getTask(lesson.task.practice) : undefined;
  const related = lesson.related.map(resolve).filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <LessonView
      lesson={lesson}
      moduleTitle={mod.title}
      id={lessonId(lesson)}
      prev={pv ? { href: `/learn/${pv.module}/${pv.slug}`, title: pv.title } : null}
      next={nx ? { href: `/learn/${nx.module}/${nx.slug}`, title: nx.title } : null}
      related={related}
      hasTask={!!task}
      taskTitle={task?.title ?? ""}
    />
  );
}
