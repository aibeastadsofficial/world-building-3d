import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/validation";
import { createEnquiryAndLead, getPublicSettings } from "@/lib/db/store";
import { buildWhatsAppHref, sendAgencyEmailNotification } from "@/lib/notifications";

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = enquirySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your submission fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const { enquiry, lead } = await createEnquiryAndLead(data);
    const settings = await getPublicSettings();

    const emailStatus = await sendAgencyEmailNotification({
      subject: `WORLD BUILDERS New ${data.kind} — ${data.fullName} (${data.companyName || data.businessCategory})`,
      replyTo: data.email,
      text: [
        `Name: ${data.fullName}`,
        `Company: ${data.companyName || "N/A"}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone}`,
        `Location: ${data.businessLocation || "N/A"}`,
        `Category: ${data.businessCategory}`,
        `Services: ${data.requiredServices.join(", ") || data.kind}`,
        `Design Preference: ${data.designPreference}`,
        `Budget: ${data.estimatedBudget}`,
        `Timeline: ${data.preferredTimeline}`,
        `Description: ${data.projectDescription}`,
      ].join("\n"),
    });

    const whatsappHref = settings.whatsappNumber
      ? buildWhatsAppHref(
          settings.whatsappNumber,
          `Hello WORLD BUILDERS, I just submitted a project brief (${enquiry.id.slice(0, 8)}).\nName: ${data.fullName}\nCompany: ${data.companyName || "N/A"}\nServices: ${data.requiredServices.join(", ") || data.kind}\nBudget: ${data.estimatedBudget}`
        )
      : null;

    return NextResponse.json(
      {
        ok: true,
        enquiry,
        leadId: lead.id,
        emailStatus,
        whatsappHref,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Enquiry submission error:", err);
    return NextResponse.json({ error: "Unable to save your enquiry." }, { status: 500 });
  }
}
