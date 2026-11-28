export type HistType = "lesson" | "task" | "quiz" | "project" | "ach" | "daily";
export type Hist = { t: number; type: HistType; label: string; xp: number; href?: string };
export type Course = { modules: { id: string; lessons: string[] }[] };

export type State = {
  v: 1;
  xp: number;
  completed: string[];
  quiz: Record<string, { c: number; n: number }>;
  tasks: Record<string, { done: boolean; att: number; ok: number; fail: number }>;
  projects: string[];
  streak: { count: number; last: string };
  days: string[];
  history: Hist[];
  saved: string[];
  favs: string[];
  ach: Record<string, number>;
  last: { href: string; title: string } | null;
  daily: { date: string; lessons: number; tasks: number; quiz: number; paid: string[] };
  stats: { correct: number; wrong: number };
};

export const XP = { lesson: 50, task: 30, project: 150, perfectQuiz: 10, daily: 20, ach: 25 };

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const yesterday = () => {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function emptyState(): State {
  return {
    v: 1, xp: 0, completed: [], quiz: {}, tasks: {}, projects: [], streak: { count: 0, last: "" }, days: [], history: [], saved: [], favs: [], ach: {}, last: null,
    daily: { date: today(), lessons: 0, tasks: 0, quiz: 0, paid: [] }, stats: { correct: 0, wrong: 0 },
  };
}

export function levelOf(xp: number) {
  const per = 200;
  const level = Math.floor(xp / per) + 1;
  return { level, into: xp % per, need: per, title: ["Новичок", "Ученик", "Скриптер", "Кодер", "Разработчик", "Инженер", "Архитектор", "Эксперт", "Мастер", "Легенда"][Math.min(9, Math.floor((level - 1) / 3))] };
}

export const DAILY_GOALS = [
  { id: "lessons", title: "Пройди 1 урок", goal: 1, key: "lessons" as const },
  { id: "tasks", title: "Реши 1 практическое задание", goal: 1, key: "tasks" as const },
  { id: "quiz", title: "Дай 3 правильных ответа в тестах", goal: 3, key: "quiz" as const },
];

function pushHist(s: State, h: Omit<Hist, "t">) {
  s.history = [{ ...h, t: Date.now() }, ...s.history].slice(0, 80);
}

/** Обновляет серию, активные дни, ежедневные задания. Мутирует копию. */
export function touch(s: State) {
  const d = today();
  if (s.daily.date !== d) s.daily = { date: d, lessons: 0, tasks: 0, quiz: 0, paid: [] };
  if (s.streak.last !== d) {
    s.streak = { count: s.streak.last === yesterday() ? s.streak.count + 1 : 1, last: d };
  }
  if (!s.days.includes(d)) s.days = [...s.days, d].slice(-120);
}

export function payDaily(s: State) {
  for (const g of DAILY_GOALS) {
    if (s.daily[g.key] >= g.goal && !s.daily.paid.includes(g.id)) {
      s.daily.paid = [...s.daily.paid, g.id];
      s.xp += XP.daily;
      pushHist(s, { type: "daily", label: `Ежедневное задание: ${g.title}`, xp: XP.daily });
    }
  }
}

export const act = {
  completeLesson(s: State, id: string, title: string, href: string) {
    if (s.completed.includes(id)) return;
    touch(s);
    s.completed = [...s.completed, id];
    s.xp += XP.lesson;
    s.daily.lessons++;
    pushHist(s, { type: "lesson", label: `Урок завершён: ${title}`, xp: XP.lesson, href });
    payDaily(s);
  },
  quiz(s: State, id: string, title: string, correct: number, n: number) {
    touch(s);
    s.stats.correct += correct;
    s.stats.wrong += n - correct;
    s.daily.quiz += correct;
    const prev = s.quiz[id];
    const perfectFirst = correct === n && !(prev && prev.c === prev.n);
    if (!prev || correct > prev.c) s.quiz[id] = { c: correct, n };
    if (perfectFirst) {
      s.xp += XP.perfectQuiz;
      pushHist(s, { type: "quiz", label: `Тест без ошибок: ${title}`, xp: XP.perfectQuiz });
    }
    payDaily(s);
  },
  task(s: State, id: string, title: string, ok: boolean) {
    touch(s);
    const t = s.tasks[id] ?? { done: false, att: 0, ok: 0, fail: 0 };
    t.att++;
    if (ok) t.ok++;
    else t.fail++;
    s.stats.correct += ok ? 1 : 0;
    s.stats.wrong += ok ? 0 : 1;
    if (ok && !t.done) {
      t.done = true;
      s.xp += XP.task;
      s.daily.tasks++;
      pushHist(s, { type: "task", label: `Задание решено: ${title}`, xp: XP.task, href: `/practice?task=${id}` });
    } else if (!ok) pushHist(s, { type: "task", label: `Попытка не засчитана: ${title}`, xp: 0, href: `/practice?task=${id}` });
    s.tasks = { ...s.tasks, [id]: t };
    payDaily(s);
  },
  project(s: State, id: string, title: string) {
    touch(s);
    if (s.projects.includes(id)) s.projects = s.projects.filter((p) => p !== id);
    else {
      s.projects = [...s.projects, id];
      s.xp += XP.project;
      pushHist(s, { type: "project", label: `Проект завершён: ${title}`, xp: XP.project, href: `/projects/${id}` });
    }
  },
  toggle(s: State, key: "saved" | "favs", id: string) {
    s[key] = s[key].includes(id) ? s[key].filter((x) => x !== id) : [...s[key], id];
  },
};

export function moduleDone(s: State, c: Course, id: string) {
  const m = c.modules.find((x) => x.id === id);
  return !!m && m.lessons.length > 0 && m.lessons.every((l) => s.completed.includes(l));
}

export function merge(a: State, b: State): State {
  const u = <T,>(x: T[], y: T[]) => Array.from(new Set([...x, ...y]));
  const tasks: State["tasks"] = { ...a.tasks };
  for (const [k, v] of Object.entries(b.tasks)) {
    const o = tasks[k];
    tasks[k] = o ? { done: o.done || v.done, att: Math.max(o.att, v.att), ok: Math.max(o.ok, v.ok), fail: Math.max(o.fail, v.fail) } : v;
  }
  const quiz: State["quiz"] = { ...a.quiz };
  for (const [k, v] of Object.entries(b.quiz)) if (!quiz[k] || v.c > quiz[k].c) quiz[k] = v;
  const sa = a.streak.last >= b.streak.last ? a : b;
  const hist = [...a.history, ...b.history].sort((x, y) => y.t - x.t).filter((h, i, arr) => arr.findIndex((z) => z.t === h.t && z.label === h.label) === i).slice(0, 80);
  return {
    ...emptyState(),
    xp: Math.max(a.xp, b.xp), completed: u(a.completed, b.completed), quiz, tasks, projects: u(a.projects, b.projects), streak: sa.streak, days: u(a.days, b.days).sort().slice(-120),
    history: hist, saved: u(a.saved, b.saved), favs: u(a.favs, b.favs), ach: { ...b.ach, ...a.ach }, last: a.last ?? b.last, daily: sa.daily,
    stats: { correct: Math.max(a.stats.correct, b.stats.correct), wrong: Math.max(a.stats.wrong, b.stats.wrong) },
  };
}
