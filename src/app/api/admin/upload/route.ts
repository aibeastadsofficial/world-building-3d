import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { registerMediaAsset } from "@/lib/db/store";

export const runtime = "nodejs";

const ALLOWED_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg", ".glb", ".gltf"]);

export async function POST(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") || "image");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: `Unsupported format "${ext}". Allowed: PNG, JPG, WEBP, SVG, GLB, GLTF.` },
        { status: 400 }
      );
    }

    const isModel = ext === ".glb" || ext === ".gltf";
    const subDir = isModel ? "models" : "admin";
    const targetDir = path.join(process.cwd(), "public", "uploads", subDir);
    await fs.mkdir(targetDir, { recursive: true });

    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    const dest = path.join(targetDir, safeName);
    await fs.writeFile(dest, Buffer.from(await file.arrayBuffer()));

    const publicUrl = `/uploads/${subDir}/${safeName}`;
    const asset = await registerMediaAsset({
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      byteSize: file.size,
      publicUrl,
      kind: isModel ? "model_3d" : kind === "texture" ? "texture" : "image",
    });

    return NextResponse.json({ ok: true, asset }, { status: 201 });
  } catch (err) {
    console.error("Admin upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
