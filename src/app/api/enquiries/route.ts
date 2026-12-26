import { NextResponse } from "next/server";
import { createEnquiry } from "@/lib/db/store";
import { sendStudioEmailNotification } from "@/lib/notifications";
import { enquirySchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const record = await createEnquiry(parsed.data);
    const emailStatus = await sendStudioEmailNotification({
      subject: `New Quotation Enquiry — ${record.productName || "General"} (${record.fullName})`,
      replyTo: record.email,
      text: [
        `Name: ${record.fullName}`,
        `Email: ${record.email}`,
        `Phone: ${record.phone}`,
        `Product: ${record.productName || "N/A"}`,
        `Material: ${record.selectedMaterial || "N/A"}`,
        `Colour: ${record.selectedColor || "N/A"}`,
        `Message: ${record.message}`,
      ].join("\n"),
    });

    return NextResponse.json(
      {
        ok: true,
        enquiry: record,
        emailNotificationStatus: emailStatus,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Enquiry POST error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to save your enquiry right now. Please try again." },
      { status: 500 }
    );
  }
}
