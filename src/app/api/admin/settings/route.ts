import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { readSnapshot, updateSiteSettings } from "@/lib/db/store";
import { siteSettingsUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readSnapshot();
  return NextResponse.json({ siteSettings: db.siteSettings });
}

export async function PATCH(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = siteSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }

  const siteSettings = await updateSiteSettings(parsed.data);
  return NextResponse.json({ ok: true, siteSettings });
}
