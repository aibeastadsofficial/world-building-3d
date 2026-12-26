import React from "react";

export default function PrivacyPolicyPage() {
  return (
    <div className="pt-32 pb-24 max-w-3xl mx-auto px-6 space-y-6">
      <p className="editorial-kicker">Legal &amp; Data Stewardship</p>
      <h1 className="font-editorial text-4xl sm:text-5xl text-[#30241C]">
        Privacy Policy
      </h1>
      <p className="text-sm leading-relaxed text-[#777067]">
        Absolute Interiors collects only the contact details, project specifications, and optional floor plan uploads you voluntarily submit through our quotation or consultation booking forms.
      </p>
      <p className="text-sm leading-relaxed text-[#777067]">
        Submitted records are stored securely for preparing interior design proposals, bespoke furniture quotations, and scheduling consultations. Favourites use a minimal HTTP-only session identifier solely to remember your curated furniture selections.
      </p>
    </div>
  );
}
