import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { progress, users } from "@/db/schema";
import { createSession, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const username = String(body?.username ?? "").trim();
  const password = String(body?.password ?? "");
  const rows = await db.select().from(users).where(eq(users.username, username)).limit(1);
  const u = rows[0];
  if (!u || !verifyPassword(password, u.passwordHash)) return NextResponse.json({ error: "Неверное имя пользователя или пароль" }, { status: 401 });
  await createSession(u.id);
  const p = await db.select().from(progress).where(eq(progress.userId, u.id)).limit(1);
  return NextResponse.json({ user: { id: u.id, username: u.username }, state: p[0]?.state ?? null });
}
