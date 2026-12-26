export interface NotificationPayload {
  subject: string;
  replyTo: string;
  text: string;
}

export async function sendStudioEmailNotification(
  payload: NotificationPayload
): Promise<"sent" | "queued-log" | "skipped"> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.NOTIFICATION_FROM_EMAIL;
  const toEmail = process.env.NOTIFICATION_TO_EMAIL;

  if (!apiKey || !fromEmail || !toEmail) {
    console.info("[Absolute Interiors Notification Log]", {
      subject: payload.subject,
      replyTo: payload.replyTo,
      preview: payload.text.slice(0, 180),
    });
    return "queued-log";
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.replyTo,
        subject: payload.subject,
        text: payload.text,
      }),
    });
    return res.ok ? "sent" : "queued-log";
  } catch {
    return "queued-log";
  }
}

export function buildWhatsAppHref(phoneNumber: string, message: string): string | null {
  const cleaned = phoneNumber.replace(/[^\d]/g, "");
  if (!cleaned) return null;
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}
