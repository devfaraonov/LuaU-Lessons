import type { Metadata } from "next";
import ProfileView from "@/components/pages/ProfileView";
import { MODULES, lessonTitles } from "@/data/course";
import { TASKS } from "@/data/practice";

export const metadata: Metadata = { title: "Профиль" };

export default function ProfilePage() {
  return <ProfileView titles={lessonTitles()} modules={MODULES.map((m) => ({ id: m.id, title: m.title }))} tasks={Object.fromEntries(TASKS.map((t) => [t.id, t.title]))} />;
}
