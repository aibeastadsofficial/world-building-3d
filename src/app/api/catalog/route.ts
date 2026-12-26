import { NextResponse } from "next/server";
import { getPublicSettings, readSnapshot } from "@/lib/db/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const [snapshot, siteSettings] = await Promise.all([
    readSnapshot(),
    getPublicSettings(),
  ]);

  return NextResponse.json({
    categories: snapshot.categories,
    materials: snapshot.materials,
    products: snapshot.products.filter((p) => p.isPublished),
    projects: snapshot.projects,
    services: snapshot.services,
    siteSettings,
  });
}
