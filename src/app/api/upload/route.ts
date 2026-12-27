import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { registerUploadedDocument } from "@/lib/db/store";

export const runtime = "nodejs";

const ALLOWED_EXT = new Set([".pdf", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".doc", ".docx", ".txt"]);
const MAX_BYTES = 15 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const ownerEmail = String(formData.get("ownerEmail") || "guest@enquiry").trim().toLowerCase();
    const categoryRaw = String(formData.get("category") || "reference");
    const projectId = formData.get("projectId") ? String(formData.get("projectId")) : null;

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File exceeds 15 MB limit." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type "${ext}". Allowed: PDF, PNG, JPG, WEBP, SVG, DOC, DOCX, TXT.` },
        { status: 400 }
      );
    }

    const targetDir = path.join(process.cwd(), "public", "uploads", "documents");
    await fs.mkdir(targetDir, { recursive: true });
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    await fs.writeFile(path.join(targetDir, safeName), Buffer.from(await file.arrayBuffer()));

    const category =
      categoryRaw === "brochure" ||
      categoryRaw === "logo" ||
      categoryRaw === "project_doc" ||
      categoryRaw === "deliverable"
        ? categoryRaw
        : "reference";

    const doc = await registerUploadedDocument({
      ownerEmail,
      projectId,
      enquiryId: null,
      category,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      byteSize: file.size,
      publicUrl: `/uploads/documents/${safeName}`,
    });

    return NextResponse.json({ ok: true, document: doc }, { status: 201 });
  } catch (err) {
    console.error("Document upload error:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
