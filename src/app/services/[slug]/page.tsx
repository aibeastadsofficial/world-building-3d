import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2, Layers } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";
import { ServiceHero3D } from "@/components/services/ServiceHero3D";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await readSnapshot();
  const srv = db.services.find((s) => s.slug === slug);
  if (!srv) return { title: "Service Not Found" };
  return {
    title: srv.title,
    description: srv.heroDescription,
    alternates: { canonical: `/services/${srv.slug}` },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readSnapshot();
  const service = db.services.find((s) => s.slug === slug && s.isPublished);
  if (!service) notFound();

  const relatedPortfolio = db.portfolioItems.filter((p) => p.isPublished).slice(0, 3);

  const sceneIndexMap: Record<string, number> = {
    "website-development": 0,
    "ecommerce-development": 1,
    "digital-marketing": 2,
    seo: 3,
    "social-media-marketing": 4,
    "branding-creative": 4,
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.description,
    provider: {
      "@type": "Organization",
      name: db.websiteSettings.companyName,
    },
  };

  return (
    <div className="pt-28 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      <div className="mx-auto max-w-7xl px-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs font-mono text-[var(--wb-text-secondary)] mb-6">
          <Link href="/" className="hover:text-[#00D9FF]">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/services" className="hover:text-[#00D9FF]">Services</Link>
          <span className="mx-2">/</span>
          <span className="text-[var(--wb-text-primary)]">{service.shortTitle}</span>
        </nav>

        {/* Cinematic Service Hero */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="wb-kicker">{service.title.toUpperCase()}</p>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--wb-text-primary)]">
              {service.heroHeadline}
            </h1>
            <p className="text-base leading-relaxed text-[var(--wb-text-secondary)]">
              {service.heroDescription}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/start-project?service=${encodeURIComponent(service.title)}`}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563FF] to-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(37,99,255,0.4)]"
              >
                {service.ctaLabel}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-full wb-glass px-5 py-3 text-sm font-medium text-[var(--wb-text-primary)]"
              >
                <Layers className="h-4 w-4 text-[#00D9FF]" />
                View Packages
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ServiceHero3D
              sceneIndex={sceneIndexMap[service.sceneKey] ?? 0}
              label={service.shortTitle}
            />
          </div>
        </div>

        {/* Deliverables & Capabilities */}
        <div className="mt-20 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-3xl wb-card p-8">
            <p className="wb-kicker">WHAT IS INCLUDED</p>
            <h2 className="font-heading mt-3 text-2xl font-bold text-[var(--wb-text-primary)]">
              Core Deliverables
            </h2>
            <ul className="mt-6 space-y-3">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--wb-text-primary)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00D9FF] mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              {service.capabilities.map((cap) => (
                <div key={cap.title} className="rounded-3xl wb-card p-6">
                  <h3 className="font-heading text-lg font-bold text-[var(--wb-text-primary)]">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--wb-text-secondary)]">
                    {cap.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl wb-card p-7">
              <p className="wb-kicker">EXECUTION WORKFLOW</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {service.processHighlights.map((step, i) => (
                  <div
                    key={step}
                    className="flex items-center gap-3 rounded-2xl border border-[var(--wb-border)] px-4 py-3"
                  >
                    <span className="font-mono text-xs text-[#00D9FF]">0{i + 1}</span>
                    <span className="text-sm text-[var(--wb-text-primary)]">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Relevant Portfolio Concept Showcases */}
        <div className="mt-20">
          <div className="flex items-center justify-between">
            <div>
              <p className="wb-kicker">PORTFOLIO EXAMPLES</p>
              <h2 className="font-heading mt-2 text-2xl sm:text-3xl font-bold text-[var(--wb-text-primary)]">
                Featured Concept Demonstrations
              </h2>
            </div>
            <Link href="/portfolio" className="text-xs font-semibold text-[#00D9FF] hover:underline">
              Explore Full Exhibition →
            </Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {relatedPortfolio.map((item) => (
              <Link
                key={item.id}
                href={`/portfolio/${item.slug}`}
                className="group rounded-3xl wb-card p-6 transition hover:border-[#2563FF]/60"
              >
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#00D9FF]">
                  {item.isConceptDemo ? "Concept Demo" : "Case Study"} • {item.industry}
                </span>
                <h3 className="font-heading mt-3 text-lg font-bold text-[var(--wb-text-primary)] group-hover:text-[#00D9FF] transition">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--wb-text-secondary)]">
                  {item.shortDescription}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
