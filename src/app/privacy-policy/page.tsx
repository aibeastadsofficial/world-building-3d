import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "WORLD BUILDERS Privacy Policy, enquiry data handling, and cookie consent controls.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-3xl px-6 space-y-6">
        <p className="wb-kicker">LEGAL & PRIVACY</p>
        <h1 className="font-heading text-4xl font-bold text-[var(--wb-text-primary)]">
          Privacy Policy
        </h1>
        <div className="rounded-3xl wb-card p-8 space-y-4 text-sm leading-relaxed text-[var(--wb-text-secondary)]">
          <p>
            WORLD BUILDERS collects contact and project requirement information solely to evaluate, scope, and deliver requested digital services, client portal collaboration, and invoicing.
          </p>
          <p>
            <strong className="text-[var(--wb-text-primary)]">Cookies & Tracking:</strong> Essential session cookies are used strictly for Dark/Light theme preferences and secure Admin/Client Portal authentication. Optional Google Analytics or Meta Pixel tags remain inactive unless explicitly accepted in the consent banner.
          </p>
          <p>
            <strong className="text-[var(--wb-text-primary)]">Uploaded Documents:</strong> Brochures, logos, and project files uploaded through the Project Requirement Builder or Client Portal are stored securely for project scoping and delivery.
          </p>
        </div>
      </div>
    </div>
  );
}
