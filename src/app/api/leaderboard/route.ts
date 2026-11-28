import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { progress, users } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db
    .select({ username: users.username, xp: progress.xp, completed: progress.completed })
    .from(progress)
    .innerJoin(users, eq(users.id, progress.userId))
    .orderBy(desc(progress.xp))
    .limit(20);
  return NextResponse.json({ rows });
}
