import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";
import { CaseStudyDeviceInspector } from "@/components/portfolio/CaseStudyDeviceInspector";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await readSnapshot();
  const item = db.portfolioItems.find((p) => p.slug === slug);
  if (!item) return { title: "Project Not Found" };
  return {
    title: item.title,
    description: item.shortDescription,
    alternates: { canonical: `/portfolio/${item.slug}` },
  };
}

export default async function PortfolioCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readSnapshot();
  const item = db.portfolioItems.find((p) => p.slug === slug && p.isPublished);
  if (!item) notFound();

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[var(--wb-text-secondary)] hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio Exhibition
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-[#2563FF]/15 border border-[#2563FF]/40 px-3.5 py-1 font-mono text-xs text-[#00D9FF]">
            {item.industry}
          </span>
          <span className="rounded-full border border-[var(--wb-border)] px-3.5 py-1 font-mono text-xs text-[var(--wb-text-secondary)]">
            {item.isConceptDemo ? "Concept Demonstration" : "Verified Client Case Study"}
          </span>
        </div>

        <h1 className="font-heading mt-4 max-w-4xl text-3xl sm:text-5xl font-bold tracking-tight text-[var(--wb-text-primary)]">
          {item.title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--wb-text-secondary)]">
          {item.shortDescription}
        </p>

        {/* Interactive 3D Device Inspector (Desktop / Tablet / Mobile) */}
        <div className="mt-10">
          <CaseStudyDeviceInspector item={item} />
        </div>

        {/* Case Study Details */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl wb-card p-8">
              <h2 className="font-heading text-xl font-bold text-[var(--wb-text-primary)]">
                Requirements & Objectives
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--wb-text-secondary)]">
                {item.clientRequirements}
              </p>
            </div>
            <div className="rounded-3xl wb-card p-8">
              <h2 className="font-heading text-xl font-bold text-[var(--wb-text-primary)]">
                Design & Architecture Approach
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--wb-text-secondary)]">
                {item.designApproach}
              </p>
            </div>
            <div className="rounded-3xl wb-card p-8">
              <h2 className="font-heading text-xl font-bold text-[var(--wb-text-primary)]">
                Case Study Narrative
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--wb-text-secondary)]">
                {item.caseStudyBody}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl wb-card p-7">
              <h3 className="font-heading text-lg font-bold text-[var(--wb-text-primary)]">
                Services Provided
              </h3>
              <ul className="mt-4 space-y-2.5">
                {item.servicesProvided.map((s) => (
                  <li key={s} className="flex items-center gap-2 text-sm text-[var(--wb-text-primary)]">
                    <CheckCircle2 className="h-4 w-4 text-[#00D9FF]" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl wb-card p-7">
              <h3 className="font-heading text-lg font-bold text-[var(--wb-text-primary)]">
                Technology Stack
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {item.techStack.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[var(--wb-border)] px-3 py-1 font-mono text-xs text-[var(--wb-text-primary)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {item.verifiedResults.length > 0 && (
              <div className="rounded-3xl wb-card p-7 border-[#00D9FF]/40">
                <h3 className="font-heading text-lg font-bold text-[var(--wb-text-primary)]">
                  Verified Outcomes
                </h3>
                <ul className="mt-4 space-y-2">
                  {item.verifiedResults.map((res) => (
                    <li key={res} className="text-sm text-[#00D9FF]">
                      • {res}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-3xl wb-card p-7">
              <h3 className="font-heading text-lg font-bold text-[var(--wb-text-primary)]">
                Build Similar Experience
              </h3>
              <p className="mt-2 text-xs text-[var(--wb-text-secondary)]">
                Interested in a bespoke build for {item.industry}? Configure your project requirements in minutes.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href={`/start-project?category=${encodeURIComponent(item.industry)}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Start Similar Project
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                {item.liveWebsiteUrl && (
                  <a
                    href={item.liveWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-4 py-2.5 text-xs font-medium"
                  >
                    Visit Live Site ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
