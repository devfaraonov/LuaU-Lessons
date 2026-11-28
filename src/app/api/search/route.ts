import { NextResponse } from "next/server";
import { search } from "@/lib/api-data";

export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  const res = search({
    q: u.get("q") ?? "",
    cat: u.get("cat") || undefined,
    layer: u.get("layer") || undefined,
    kind: u.get("kind") || undefined,
    limit: Math.min(50, Number(u.get("limit")) || 12),
  });
  return NextResponse.json(res);
}
