"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import Logo from "@/components/Logo";
import { useProgress } from "@/components/ProgressProvider";

export default function LoginPage() {
  const { authAction, user } = useProgress();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    const r = await authAction(mode, u, p);
    setBusy(false);
    if (r) setErr(r); else router.push("/profile");
  };
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-5 py-10">
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass grad-border w-full space-y-4 p-7">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="text-center text-xl font-bold text-white">{mode === "register" ? "Создать аккаунт" : "Вход"}</h1>
        {user && <p className="rounded-lg bg-emerald-500/10 p-2 text-center text-sm text-emerald-300">Вы вошли как {user.username}</p>}
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-black/30 p-1" role="tablist">{(["register", "login"] as const).map((m) => <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`rounded-lg py-2 text-sm font-semibold transition ${mode === m ? "bg-violet-600 text-white" : "text-slate-400"}`}>{m === "register" ? "Регистрация" : "Вход"}</button>)}</div>
        <label className="block text-sm text-slate-300">Имя пользователя<input className="input mt-1" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" required minLength={3} maxLength={24} /></label>
        <label className="block text-sm text-slate-300">Пароль<input type="password" className="input mt-1" value={p} onChange={(e) => setP(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={6} /></label>
        {err && <p role="alert" className="rounded-lg bg-red-500/10 p-2 text-sm text-red-300">{err}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Подождите…" : mode === "register" ? "Зарегистрироваться" : "Войти"}</button>
        <p className="text-center text-xs text-slate-500">Аккаунт нужен только для синхронизации прогресса между устройствами. Без него всё работает локально. <Link href="/" className="text-cyan-300 underline">На главную</Link></p>
      </motion.form>
    </div>
  );
}
