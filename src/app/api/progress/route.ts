import { NextResponse } from "next/server";
import { db } from "@/db";
import { progress } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const state = body?.state;
  if (!state || typeof state !== "object" || JSON.stringify(state).length > 400_000) return NextResponse.json({ error: "bad state" }, { status: 400 });
  const xp = Math.max(0, Math.floor(Number(state.xp) || 0));
  const completed = Array.isArray(state.completed) ? state.completed.length : 0;
  await db
    .insert(progress)
    .values({ userId: user.id, state, xp, completed })
    .onConflictDoUpdate({ target: progress.userId, set: { state, xp, completed, updatedAt: new Date() } });
  return NextResponse.json({ ok: true });
}
