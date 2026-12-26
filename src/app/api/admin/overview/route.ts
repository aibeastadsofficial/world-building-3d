import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { readSnapshot } from "@/lib/db/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const snapshot = await readSnapshot();
  return NextResponse.json(snapshot);
}
