# LuauLab — интерактивная академия Luau

Next.js (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion · Monaco Editor · PostgreSQL (Drizzle ORM).

## Что внутри
- `src/data/lessons/*` — 52 подробных урока (25 модулей), `src/data/practice.ts` — 46 заданий с автопроверкой и скрытыми тестами, `src/data/projects.ts` — 23 проекта.
- `public/luau/*` — настоящий Luau в WebAssembly (пакет `luau-web`) + `worker.js` (Web Worker-песочница, виртуальный планировщик `task.*`, учебная симуляция Roblox API на Luau). Код выполняется **только в браузере**, в изолированном воркере с таймаутом.
- `data/api/**` — справочник API (955 классов, 8183 члена, 664 enum, 49 типов данных, библиотеки Luau), **генерируется автоматически**.
- Backend: регистрация/вход (cookie-сессия, scrypt), синхронизация прогресса (`/api/progress`), таблица лидеров. Без аккаунта прогресс хранится в `localStorage`.

## Обновление справочника API
```bash
node scripts/build-api-catalog.mjs
# или со своими копиями источников:
CREATOR_DOCS_DIR=/path/to/creator-docs/content/en-us/reference/engine API_DUMP=/path/API-Dump.json node scripts/build-api-catalog.mjs
```
Скрипт скачивает официальный API Dump (Roblox-Client-Tracker) и `Roblox/creator-docs`, пересобирает `data/api/*` — страницы справочника обновляются без ручных правок.

## Обновление рантайма Luau
`cp -r node_modules/luau-web/src/* public/luau/` (кроме `worker.js`, `index.d.ts`).

## База данных
`npx drizzle-kit push` — создаёт таблицы `users` и `progress`.
