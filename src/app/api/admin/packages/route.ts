import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { updateServicePackage } from "@/lib/db/store";
import { packageUpdateSchema } from "@/lib/validation";

export async function PATCH(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const json = await req.json();
    const parsed = packageUpdateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid package" }, { status: 400 });
    }
    const { id, ...patch } = parsed.data;
    const updated = await updateServicePackage(id, patch, session.email);
    if (!updated) return NextResponse.json({ error: "Package not found" }, { status: 404 });
    return NextResponse.json({ ok: true, servicePackage: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update package" }, { status: 400 });
  }
}
