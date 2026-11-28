"use client";
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import ProgressProvider from "./ProgressProvider";
import Shell from "./Shell";
import type { Course } from "@/lib/progress-core";

export default function Providers({ course, children }: { course: Course; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ProgressProvider course={course}>
        <Shell>{children}</Shell>
      </ProgressProvider>
    </MotionConfig>
  );
}
