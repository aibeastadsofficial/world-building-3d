import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Services",
  description:
    "Explore WORLD BUILDERS digital solutions: Website Designing & 3D Development, E-commerce, Digital Marketing, SEO, Social Media, and Creative Branding.",
};

export default async function ServicesIndexPage() {
  const db = await readSnapshot();
  const services = db.services.filter((s) => s.isPublished).sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6">
        <p className="wb-kicker">ALL SERVICES</p>
        <h1 className="font-heading mt-4 max-w-4xl text-4xl sm:text-6xl font-bold tracking-tight text-[var(--wb-text-primary)]">
          Design. Develop. Market. Grow.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-[var(--wb-text-secondary)]">
          Every capability inside WORLD BUILDERS is built to operate standalone or interlock into a unified digital growth engine.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {services.map((srv, idx) => (
            <article
              key={srv.id}
              className="rounded-3xl wb-card p-8 flex flex-col justify-between transition hover:border-[#2563FF]/60"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#00D9FF]">
                    0{idx + 1} / {srv.shortTitle}
                  </span>
                </div>
                <h2 className="font-heading mt-3 text-2xl sm:text-3xl font-bold text-[var(--wb-text-primary)]">
                  {srv.title}
                </h2>
                <p className="mt-2 text-sm font-medium text-[#00D9FF]">{srv.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--wb-text-secondary)]">
                  {srv.description}
                </p>

                <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                  {srv.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2 text-xs text-[var(--wb-text-primary)]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00D9FF] mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[var(--wb-border)] pt-5">
                <Link
                  href={`/services/${srv.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition"
                >
                  {srv.ctaLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/start-project?service=${encodeURIComponent(srv.title)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-4 py-2.5 text-xs font-medium text-[var(--wb-text-primary)] hover:border-[#00D9FF] transition"
                >
                  Request Proposal
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
