import type { Metadata } from "next";
import { getPublicSettings } from "@/lib/db/store";
import { ProjectRequirementBuilder } from "@/components/forms/ProjectRequirementBuilder";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Start Your Project",
  description:
    "Configure your website, 3D experience, e-commerce store, SEO, or digital marketing requirements with the WORLD BUILDERS interactive project builder.",
};

export default async function StartProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; service?: string }>;
}) {
  const [params, settings] = await Promise.all([searchParams, getPublicSettings()]);

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-6">
        <p className="wb-kicker">INTERACTIVE PROJECT REQUIREMENT BUILDER</p>
        <h1 className="font-heading mt-3 text-4xl sm:text-5xl font-bold tracking-tight text-[var(--wb-text-primary)]">
          Design Your Digital World Scope.
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[var(--wb-text-secondary)]">
          Select your industry, services, 2D/3D design direction, upload brand documents, and send your brief directly into our CRM pipeline.
        </p>

        <div className="mt-10">
          <ProjectRequirementBuilder
            initialCategory={params.category}
            initialService={params.service}
            whatsappConfigured={Boolean(settings.whatsappNumber)}
          />
        </div>
      </div>
    </div>
  );
}
