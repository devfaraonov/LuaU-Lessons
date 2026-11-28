import { moduleDone, type Course, type State } from "@/lib/progress-core";

export type Achievement = { id: string; title: string; desc: string; icon: string; tier: "bronze" | "silver" | "gold" | "legend"; check: (s: State, c: Course) => boolean };

const tasksDone = (s: State) => Object.values(s.tasks).filter((t) => t.done).length;

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-lesson", title: "Первый шаг", desc: "Заверши свой первый урок.", icon: "👣", tier: "bronze", check: (s) => s.completed.length >= 1 },
  { id: "first-script", title: "Первый скрипт", desc: "Реши первое практическое задание.", icon: "📜", tier: "bronze", check: (s) => tasksDone(s) >= 1 },
  { id: "first-function", title: "Первая функция", desc: "Реши задание «Сумма двух чисел» (fn-sum).", icon: "⚙️", tier: "bronze", check: (s) => !!s.tasks["fn-sum"]?.done },
  { id: "loops-master", title: "Мастер циклов", desc: "Пройди все уроки модуля «Циклы».", icon: "🔁", tier: "silver", check: (s, c) => moduleDone(s, c, "loops") },
  { id: "tables-lord", title: "Повелитель таблиц", desc: "Пройди все уроки модуля «Таблицы».", icon: "🗂️", tier: "silver", check: (s, c) => moduleDone(s, c, "tables") },
  { id: "module-architect", title: "Архитектор модулей", desc: "Пройди все уроки модуля «Модули».", icon: "🏗️", tier: "silver", check: (s, c) => moduleDone(s, c, "modules") },
  { id: "type-wizard", title: "Маг типов", desc: "Пройди все уроки модуля «Типизация Luau».", icon: "🧙", tier: "silver", check: (s, c) => moduleDone(s, c, "typing") },
  { id: "async-ninja", title: "Асинхронный ниндзя", desc: "Пройди все уроки модуля «Асинхронность».", icon: "🥷", tier: "silver", check: (s, c) => moduleDone(s, c, "async") },
  { id: "tasks-5", title: "Практик", desc: "Реши 5 практических заданий.", icon: "🧪", tier: "bronze", check: (s) => tasksDone(s) >= 5 },
  { id: "tasks-15", title: "Решатель задач", desc: "Реши 15 практических заданий.", icon: "🎯", tier: "silver", check: (s) => tasksDone(s) >= 15 },
  { id: "quiz-ace", title: "Знаток", desc: "Дай 20 правильных ответов в тестах.", icon: "🧠", tier: "bronze", check: (s) => s.stats.correct >= 20 },
  { id: "streak-3", title: "Три дня подряд", desc: "Занимайся 3 дня подряд.", icon: "🔥", tier: "bronze", check: (s) => s.streak.count >= 3 },
  { id: "streak-7", title: "Неделя огня", desc: "Занимайся 7 дней подряд.", icon: "☄️", tier: "silver", check: (s) => s.streak.count >= 7 },
  { id: "xp-500", title: "500 XP", desc: "Набери 500 очков опыта.", icon: "⭐", tier: "bronze", check: (s) => s.xp >= 500 },
  { id: "xp-2000", title: "2000 XP", desc: "Набери 2000 очков опыта.", icon: "🌟", tier: "silver", check: (s) => s.xp >= 2000 },
  { id: "project-1", title: "Первый проект", desc: "Заверши любой практический проект.", icon: "🚀", tier: "silver", check: (s) => s.projects.length >= 1 },
  { id: "explorer", title: "Исследователь API", desc: "Добавь 3 страницы документации в избранное.", icon: "🧭", tier: "bronze", check: (s) => s.favs.length >= 3 },
  { id: "luau-master", title: "Мастер Luau", desc: "Пройди все модули языка (1–14).", icon: "👑", tier: "gold", check: (s, c) => c.modules.slice(0, 14).every((m) => moduleDone(s, c, m.id)) },
  { id: "roblox-engineer", title: "Roblox Engineer", desc: "Пройди все модули курса.", icon: "🏆", tier: "legend", check: (s, c) => c.modules.every((m) => moduleDone(s, c, m.id)) },
];
