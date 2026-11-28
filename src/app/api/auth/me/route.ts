import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { progress } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null, state: null });
  const p = await db.select().from(progress).where(eq(progress.userId, user.id)).limit(1);
  return NextResponse.json({ user, state: p[0]?.state ?? null });
}
