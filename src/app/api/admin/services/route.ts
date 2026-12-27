import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { updateService } from "@/lib/db/store";

export async function PATCH(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as { id?: string } & Record<string, unknown>;
    if (!body.id) return NextResponse.json({ error: "Service id required" }, { status: 400 });
    const { id, ...patch } = body;
    const updated = await updateService(id, patch, session.email);
    if (!updated) return NextResponse.json({ error: "Service not found" }, { status: 404 });
    return NextResponse.json({ ok: true, service: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update service" }, { status: 400 });
  }
}
