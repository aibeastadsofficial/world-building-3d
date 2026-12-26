import React from "react";
import { getPublicSettings } from "@/lib/db/store";
import { ConsultationForm } from "@/components/forms/ConsultationForm";
import { GeneralEnquiryForm } from "@/components/forms/GeneralEnquiryForm";
import { buildWhatsAppHref } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const whatsappHref = settings.whatsappNumber
    ? buildWhatsAppHref(
        settings.whatsappNumber,
        "Hello Absolute Interiors, I would like to schedule a consultation."
      )
    : null;

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
      <div className="max-w-3xl">
        <p className="editorial-kicker">Contact &amp; Private Consultations</p>
        <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-light text-[#30241C]">
          Speak With Our Interior Atelier
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#777067]">
          Schedule a private interior architecture consultation, upload your architectural floor plans, or request custom furniture quotations.
        </p>
      </div>

      <div id="booking" className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7">
          <ConsultationForm whatsappNumber={settings.whatsappNumber} />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/40 space-y-3">
            <p className="editorial-kicker">Studio Coordinates</p>
            <p className="font-editorial text-2xl text-[#30241C]">{settings.brandName}</p>
            <p className="text-sm text-[#777067]">{settings.studioAddress}</p>
            {settings.contactEmail && (
              <p className="text-sm text-[#30241C]">
                Email: <a href={`mailto:${settings.contactEmail}`} className="underline">{settings.contactEmail}</a>
              </p>
            )}
            {settings.contactPhone && (
              <p className="text-sm text-[#30241C]">
                Phone: <a href={`tel:${settings.contactPhone}`}>{settings.contactPhone}</a>
              </p>
            )}
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex mt-2 px-5 py-2.5 rounded-full bg-[#62634B] text-[#F7F1E7] text-xs tracking-[0.16em] uppercase"
              >
                Message on WhatsApp
              </a>
            )}
          </div>

          <GeneralEnquiryForm />
        </div>
      </div>
    </div>
  );
}
