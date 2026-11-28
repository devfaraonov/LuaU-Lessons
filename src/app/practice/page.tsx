import type { Metadata } from "next";
import { Suspense } from "react";
import PracticeApp from "@/components/practice/PracticeApp";

export const metadata: Metadata = { title: "Практика" };

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl p-10"><div className="skeleton h-96" /></div>}>
      <PracticeApp />
    </Suspense>
  );
}
