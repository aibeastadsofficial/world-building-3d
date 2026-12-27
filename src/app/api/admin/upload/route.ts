import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { registerMediaAsset } from "@/lib/db/store";

export const runtime = "nodejs";

const ALLOWED_EXT = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".svg",
  ".glb",
  ".gltf",
  ".mp4",
  ".webm",
  ".vtt",
  ".pdf",
]);

export async function POST(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const projectId = formData.get("projectId") ? String(formData.get("projectId")) : null;

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        {
          error: `Unsupported format "${ext}". Allowed: PNG, JPG, WEBP, SVG, MP4, WEBM, VTT, GLB, GLTF, PDF.`,
        },
        { status: 400 }
      );
    }

    const isVideo = ext === ".mp4" || ext === ".webm";
    const isModel = ext === ".glb" || ext === ".gltf";
    const isDoc = ext === ".pdf" || ext === ".vtt";
    const subDir = isVideo ? "showreel" : isModel ? "models" : isDoc ? "documents" : "admin";

    const targetDir = path.join(process.cwd(), "public", "uploads", subDir);
    await fs.mkdir(targetDir, { recursive: true });

    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    await fs.writeFile(path.join(targetDir, safeName), Buffer.from(await file.arrayBuffer()));

    const publicUrl = `/uploads/${subDir}/${safeName}`;
    const asset = await registerMediaAsset({
      projectId,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      byteSize: file.size,
      publicUrl,
      kind: isVideo ? "video" : isModel ? "model_3d" : isDoc ? "document" : "image",
      uploadedBy: session.email,
    });

    return NextResponse.json({ ok: true, asset }, { status: 201 });
  } catch (err) {
    console.error("Admin upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
