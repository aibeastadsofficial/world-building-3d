import { NextResponse } from "next/server";
import { createPasswordResetToken, resetPasswordWithToken } from "@/lib/db/store";
import { sendAgencyEmailNotification } from "@/lib/notifications";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: "request" | "reset";
      email?: string;
      token?: string;
      newPassword?: string;
    };

    if (body.action === "reset") {
      if (!body.token || !body.newPassword || body.newPassword.length < 8) {
        return NextResponse.json(
          { error: "Valid reset token and password (8+ characters) are required." },
          { status: 400 }
        );
      }
      const ok = await resetPasswordWithToken(body.token.trim(), body.newPassword);
      if (!ok) {
        return NextResponse.json({ error: "Invalid or expired recovery token." }, { status: 400 });
      }
      return NextResponse.json({ ok: true, message: "Password updated successfully." });
    }

    const email = (body.email ?? "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "Email address is required." }, { status: 400 });
    }
    const token = await createPasswordResetToken(email);
    if (token) {
      await sendAgencyEmailNotification({
        subject: `WORLD BUILDERS Password Recovery Request (${email})`,
        replyTo: email,
        text: `Recovery token generated for ${email}: ${token}`,
      });
    }

    return NextResponse.json({
      ok: true,
      message:
        "If an account matches this email, recovery instructions have been dispatched.",
      // In local development without SMTP/Resend, surface preview token cleanly when not production
      devToken: process.env.NODE_ENV !== "production" && !process.env.RESEND_API_KEY ? token : undefined,
    });
  } catch {
    return NextResponse.json({ error: "Recovery request failed." }, { status: 400 });
  }
}
