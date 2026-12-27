import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { getPublicSettings, updateWebsiteSettings } from "@/lib/db/store";

export async function GET() {
  const settings = await getPublicSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const updated = await updateWebsiteSettings(body, session.email);
    return NextResponse.json({ ok: true, settings: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update settings" }, { status: 400 });
  }
}
