import type { Metadata } from "next";
import AchievementsView from "@/components/pages/AchievementsView";
import { MODULES } from "@/data/course";

export const metadata: Metadata = { title: "Достижения" };

export default function AchievementsPage() {
  return <AchievementsView modules={MODULES.map((m) => ({ id: m.id, title: m.title }))} />;
}
