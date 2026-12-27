import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { getPublicSettings } from "@/lib/db/store";
import { buildWhatsAppHref } from "@/lib/notifications";
import { ContactFormClient } from "@/components/forms/ContactFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with WORLD BUILDERS for bespoke 3D websites, e-commerce platforms, digital marketing campaigns, or technical SEO audits.",
};

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const waHref = settings.whatsappNumber
    ? buildWhatsAppHref(settings.whatsappNumber, "Hello WORLD BUILDERS, I would like to discuss a digital project.")
    : null;

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="wb-kicker">CONTACT WORLD BUILDERS</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-tight text-[var(--wb-text-primary)]">
            Start a Conversation.
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--wb-text-secondary)]">
            Reach out for website engineering, e-commerce architecture, SEO audits, or full digital growth partnerships.
          </p>

          <div className="space-y-4 rounded-3xl wb-card p-6 text-sm">
            {settings.contactEmail && (
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#00D9FF]" />
                <a href={`mailto:${settings.contactEmail}`} className="hover:text-[#00D9FF]">
                  {settings.contactEmail}
                </a>
              </div>
            )}
            {settings.contactPhone && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#00D9FF]" />
                <span>{settings.contactPhone}</span>
              </div>
            )}
            {settings.officeAddress && (
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-[#00D9FF]" />
                <span>{settings.officeAddress}</span>
              </div>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-black"
              >
                <MessageSquare className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            )}
          </div>

          <div className="text-xs text-[var(--wb-text-secondary)]">
            Looking for a structured multi-step brief?{" "}
            <Link href="/start-project" className="text-[#00D9FF] underline">
              Launch the Project Requirement Builder →
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactFormClient />
        </div>
      </div>
    </div>
  );
}
