export type Quiz = { q: string; options: string[]; answer: number; explain: string };
export type Example = { title: string; code: string; notes: string[] };
export type Lesson = {
  module: string;
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  keywords?: string;
  /** Зачем это нужно */
  why: string;
  /** Объяснение простым языком (абзацы; поддерживается `inline code` и **жирный**) */
  theory: string[];
  syntax: string;
  examples: Example[];
  mistakes: string[];
  tips: string[];
  task: { prompt: string; practice?: string };
  quiz: Quiz[];
  /** "doc:<id>" — страница справочника, "learn:<module>/<slug>" — урок */
  related: string[];
};
