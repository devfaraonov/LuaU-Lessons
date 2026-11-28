import Hero from "@/components/home/Hero";
import { Build, DocsUpdates, FaqSection, FinalCta, LearningPath, Popular, Showcase, Stats, WhyLuau, type LevelInfo } from "@/components/home/Sections";
import { ALL_LESSONS, LEVELS, MODULES, lessonsOf } from "@/data/course";
import { TASKS } from "@/data/practice";
import { PROJECTS } from "@/data/projects";
import { meta } from "@/lib/api-data";

export const dynamic = "force-dynamic";

export default function Home() {
  const m = meta();
  const levels: LevelInfo[] = LEVELS.map((l) => {
    const mods = l.modules.map((id) => MODULES.find((x) => x.id === id)!);
    return { id: l.id, title: l.title, desc: l.desc, color: l.color, icon: l.icon, modules: mods.map((x) => ({ id: x.id, title: x.title, lessons: lessonsOf(x.id).length })), topics: mods.flatMap((x) => x.topics), lessons: mods.reduce((a, x) => a + lessonsOf(x.id).length, 0) };
  });
  const featured = ["intro/what-is-luau", "syntax/variables", "functions/function-basics", "tables/table-ops", "objects/instance-methods", "events/signals"];
  const popular = featured
    .map((id) => ALL_LESSONS.find((l) => `${l.module}/${l.slug}` === id)!)
    .map((l) => ({ href: `/learn/${l.module}/${l.slug}`, title: l.title, module: MODULES.find((x) => x.id === l.module)!.title, minutes: l.minutes, summary: l.summary }));
  const stats = {
    modules: MODULES.length, lessons: ALL_LESSONS.length, tasks: TASKS.length, projects: PROJECTS.length,
    entries: m?.counts.entries ?? 0, classes: m?.counts.classes ?? 0, members: m?.counts.members ?? 0, enums: m?.counts.enums ?? 0,
    studio: (m?.studioVersion ?? "").split("\n")[0], date: m ? new Date(m.generatedAt).toLocaleDateString("ru-RU") : "—",
  };
  return (
    <>
      <Hero />
      <Stats s={stats} />
      <WhyLuau />
      <LearningPath levels={levels} />
      <Build />
      <Popular items={popular} />
      <DocsUpdates s={stats} />
      <Showcase />
      <FaqSection />
      <FinalCta />
    </>
  );
}
