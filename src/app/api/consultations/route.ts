import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createConsultation, registerMediaAsset } from "@/lib/db/store";
import { sendStudioEmailNotification } from "@/lib/notifications";
import { consultationSchema } from "@/lib/validation";

export const runtime = "nodejs";

const ALLOWED_UPLOAD_EXT = new Set([".pdf", ".png", ".jpg", ".jpeg", ".webp"]);
const MAX_FILE_BYTES = 10 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let payload: Record<string, unknown> = {};
    const attachmentUrls: string[] = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      payload = {
        fullName: formData.get("fullName"),
        phone: formData.get("phone"),
        email: formData.get("email"),
        projectLocation: formData.get("projectLocation"),
        propertyType: formData.get("propertyType"),
        requirements: formData.get("requirements"),
        estimatedBudget: formData.get("estimatedBudget"),
        preferredDate: formData.get("preferredDate"),
        additionalMessage: formData.get("additionalMessage") || "",
        whatsappOptIn: formData.get("whatsappOptIn") === "true",
      };

      const files = formData.getAll("files");
      const uploadDir = path.join(process.cwd(), "public", "uploads", "consultations");
      await fs.mkdir(uploadDir, { recursive: true });

      for (const fileEntry of files) {
        if (!(fileEntry instanceof File) || fileEntry.size === 0) continue;
        if (fileEntry.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            { ok: false, error: `File "${fileEntry.name}" exceeds the 10 MB upload limit.` },
            { status: 400 }
          );
        }
        const ext = path.extname(fileEntry.name).toLowerCase();
        if (!ALLOWED_UPLOAD_EXT.has(ext)) {
          return NextResponse.json(
            {
              ok: false,
              error: `Unsupported file type "${ext}". Allowed: PDF, PNG, JPG, WEBP.`,
            },
            { status: 400 }
          );
        }
        const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
        const destPath = path.join(uploadDir, safeName);
        const bytes = Buffer.from(await fileEntry.arrayBuffer());
        await fs.writeFile(destPath, bytes);
        const publicUrl = `/uploads/consultations/${safeName}`;
        attachmentUrls.push(publicUrl);

        await registerMediaAsset({
          fileName: fileEntry.name,
          mimeType: fileEntry.type || "application/octet-stream",
          byteSize: fileEntry.size,
          publicUrl,
          kind: "floor_plan",
        });
      }
      payload.attachmentUrls = attachmentUrls;
    } else {
      payload = (await req.json()) as Record<string, unknown>;
    }

    const parsed = consultationSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please check the consultation form fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const emailStatus = await sendStudioEmailNotification({
      subject: `New Consultation Booking — ${parsed.data.fullName} (${parsed.data.projectLocation})`,
      replyTo: parsed.data.email,
      text: [
        `Client: ${parsed.data.fullName}`,
        `Phone: ${parsed.data.phone}`,
        `Email: ${parsed.data.email}`,
        `Location: ${parsed.data.projectLocation}`,
        `Property Type: ${parsed.data.propertyType}`,
        `Estimated Budget: ${parsed.data.estimatedBudget}`,
        `Preferred Date: ${parsed.data.preferredDate}`,
        `Requirements: ${parsed.data.requirements}`,
        `Notes: ${parsed.data.additionalMessage}`,
        `Attachments: ${parsed.data.attachmentUrls.join(", ") || "None"}`,
      ].join("\n"),
    });

    const record = await createConsultation({
      ...parsed.data,
      emailNotificationStatus: emailStatus,
    });

    return NextResponse.json(
      {
        ok: true,
        consultation: record,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Consultation POST error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to confirm and store your consultation booking. Please retry.",
      },
      { status: 500 }
    );
  }
}
