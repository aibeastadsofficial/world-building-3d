import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { createBlogPost, deleteBlogPost } from "@/lib/db/store";
import { blogCreateSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const json = await req.json();
    const parsed = blogCreateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid article" }, { status: 400 });
    }
    const post = await createBlogPost(parsed.data, session.email);
    return NextResponse.json({ ok: true, post }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to publish blog post" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Article id required" }, { status: 400 });
  const ok = await deleteBlogPost(id, session.email);
  if (!ok) return NextResponse.json({ error: "Article not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
