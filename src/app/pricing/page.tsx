import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";
import type { PackageCategory } from "@/types/domain";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing and Packages",
  description:
    "Explore configurable WORLD BUILDERS service packages for Website Development, E-commerce, Digital Marketing, and SEO.",
};

const CATEGORY_ORDER: PackageCategory[] = [
  "Website Development",
  "E-commerce",
  "Digital Marketing",
  "SEO",
];

export default async function PricingPage() {
  const db = await readSnapshot();
  const packages = db.servicePackages.filter((p) => p.isPublished);

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6">
        <p className="wb-kicker">SERVICE PACKAGES & SCOPE</p>
        <h1 className="font-heading mt-3 max-w-4xl text-4xl sm:text-6xl font-bold tracking-tight text-[var(--wb-text-primary)]">
          Packages Engineered Around Real Scope.
        </h1>
        <p className="mt-4 max-w-3xl text-base text-[var(--wb-text-secondary)]">
          Every package below is centrally configurable through the WORLD BUILDERS Admin Dashboard. Where pricing is not yet published by the studio, request an accurate custom quote tailored to your exact requirements.
        </p>

        <div className="mt-16 space-y-16">
          {CATEGORY_ORDER.map((category) => {
            const catPackages = packages
              .filter((p) => p.category === category)
              .sort((a, b) => a.sortOrder - b.sortOrder);

            return (
              <section key={category} aria-label={`${category} Packages`}>
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--wb-border)] pb-4">
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--wb-text-primary)]">
                    {category} Packages
                  </h2>
                  <span className="font-mono text-xs text-[#00D9FF]">
                    {catPackages.length} Tiers Available
                  </span>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {catPackages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className={`rounded-3xl wb-card p-6 flex flex-col justify-between transition ${
                        pkg.highlighted
                          ? "border-[#00D9FF]/60 shadow-[0_0_40px_rgba(37,99,255,0.2)]"
                          : "hover:border-[#2563FF]/50"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-widest text-[#00D9FF]">
                            {pkg.billingCycle}
                          </span>
                          {pkg.highlighted && (
                            <span className="rounded-full bg-[#2563FF]/20 border border-[#2563FF]/50 px-2.5 py-0.5 text-[10px] font-semibold text-[#00D9FF]">
                              Recommended
                            </span>
                          )}
                        </div>
                        <h3 className="font-heading mt-3 text-xl font-bold text-[var(--wb-text-primary)]">
                          {pkg.name}
                        </h3>
                        <div className="mt-3 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)]/60 px-4 py-3">
                          <p className="font-heading text-lg font-bold text-[var(--wb-text-primary)]">
                            {pkg.configuredPrice ? pkg.configuredPrice : "Custom Quote"}
                          </p>
                          <p className="font-mono text-[11px] text-[var(--wb-text-secondary)]">
                            Timeline: {pkg.deliveryEstimate}
                          </p>
                        </div>
                        <p className="mt-4 text-xs leading-relaxed text-[var(--wb-text-secondary)]">
                          {pkg.summary}
                        </p>

                        <ul className="mt-5 space-y-2">
                          {pkg.features.map((f) => (
                            <li
                              key={f}
                              className="flex items-start gap-2 text-xs text-[var(--wb-text-primary)]"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00D9FF] mt-0.5" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[var(--wb-border)]">
                        <Link
                          href={`/start-project?service=${encodeURIComponent(category)}&package=${encodeURIComponent(pkg.name)}`}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#2563FF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition"
                        >
                          Request a Quote
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
