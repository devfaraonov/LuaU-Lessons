import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 text-center">
      <div className="grad-text text-7xl font-extrabold">404</div>
      <h1 className="mt-3 text-2xl font-bold text-white">Страница не найдена</h1>
      <p className="mt-2 text-slate-400">Возможно, ссылка устарела. Воспользуйтесь поиском (Ctrl+K) или вернитесь к обучению.</p>
      <div className="mt-6 flex gap-3"><Link href="/" className="btn btn-primary">На главную</Link><Link href="/learn" className="btn btn-ghost">К обучению</Link></div>
    </div>
  );
}
