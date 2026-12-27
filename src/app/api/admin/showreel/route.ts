import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { createOrActivateShowreel } from "@/lib/db/store";
import { INITIAL_SEED } from "@/lib/data/seed";

export async function POST(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as {
      title?: string;
      description?: string;
      videoUrl?: string;
      posterUrl?: string;
      captionsUrl?: string;
      durationSeconds?: number;
      isWebglDemo?: boolean;
      isActive?: boolean;
    };

    if (!body.title) {
      return NextResponse.json({ error: "Showreel title is required." }, { status: 400 });
    }

    const showreel = await createOrActivateShowreel(
      {
        title: body.title,
        description: body.description || "WORLD BUILDERS Studio Showreel",
        videoUrl: body.videoUrl || "",
        posterUrl: body.posterUrl || "",
        captionsUrl: body.captionsUrl || "",
        durationSeconds: Number(body.durationSeconds || 90),
        isWebglDemo: body.isWebglDemo ?? !body.videoUrl,
        isActive: body.isActive ?? true,
        chapters: INITIAL_SEED.showreelVideos[0].chapters,
      },
      session.email
    );

    return NextResponse.json({ ok: true, showreel }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save showreel" }, { status: 400 });
  }
}
