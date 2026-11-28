import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const username = String(body?.username ?? "").trim();
  const password = String(body?.password ?? "");
  if (!/^[\p{L}\p{N}_-]{3,24}$/u.test(username)) return NextResponse.json({ error: "Имя: 3–24 символа (буквы, цифры, _ и -)" }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: "Пароль должен быть не короче 6 символов" }, { status: 400 });
  const exists = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);
  if (exists.length) return NextResponse.json({ error: "Это имя уже занято" }, { status: 409 });
  const [u] = await db.insert(users).values({ username, passwordHash: hashPassword(password) }).returning({ id: users.id });
  await createSession(u.id);
  return NextResponse.json({ user: { id: u.id, username } });
}
