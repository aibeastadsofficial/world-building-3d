import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Compass, Cpu, Layers, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { getPublicSettings } from "@/lib/db/store";
import { ProcessTimeline3D } from "@/components/home/ProcessTimeline3D";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About WORLD BUILDERS",
  description:
    "Discover WORLD BUILDERS' mission, vision, design philosophy, engineering approach, and digital growth strategy.",
};

export default async function AboutPage() {
  const settings = await getPublicSettings();

  return (
    <div className="pt-28 pb-20">
      <section className="mx-auto max-w-7xl px-6">
        <p className="wb-kicker">ABOUT WORLD BUILDERS</p>
        <h1 className="font-heading mt-4 max-w-4xl text-4xl sm:text-6xl font-bold tracking-tight text-[var(--wb-text-primary)]">
          {settings.primaryTagline}
        </h1>
        <p className="mt-6 max-w-3xl text-base sm:text-lg leading-relaxed text-[var(--wb-text-secondary)]">
          {settings.brandDescription}
        </p>

        {/* Mission & Vision */}
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl wb-card p-8">
            <Compass className="h-7 w-7 text-[#00D9FF]" />
            <h2 className="font-heading mt-4 text-2xl font-bold text-[var(--wb-text-primary)]">
              Our Mission
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--wb-text-secondary)]">
              {settings.aboutMission}
            </p>
          </div>
          <div className="rounded-3xl wb-card p-8">
            <Sparkles className="h-7 w-7 text-[#7C3AED]" />
            <h2 className="font-heading mt-4 text-2xl font-bold text-[var(--wb-text-primary)]">
              Our Vision
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--wb-text-secondary)]">
              {settings.aboutVision}
            </p>
          </div>
        </div>

        {/* Philosophy, Engineering, Growth */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl wb-card p-7">
            <Layers className="h-6 w-6 text-[#2563FF]" />
            <h3 className="font-heading mt-4 text-xl font-bold text-[var(--wb-text-primary)]">
              Design Philosophy
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--wb-text-secondary)]">
              {settings.designPhilosophy}
            </p>
          </div>
          <div className="rounded-3xl wb-card p-7">
            <Cpu className="h-6 w-6 text-[#00D9FF]" />
            <h3 className="font-heading mt-4 text-xl font-bold text-[var(--wb-text-primary)]">
              Development Approach
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--wb-text-secondary)]">
              {settings.developmentApproach}
            </p>
          </div>
          <div className="rounded-3xl wb-card p-7">
            <TrendingUp className="h-6 w-6 text-[#7C3AED]" />
            <h3 className="font-heading mt-4 text-xl font-bold text-[var(--wb-text-primary)]">
              Business Growth Strategy
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--wb-text-secondary)]">
              {settings.growthStrategy}
            </p>
          </div>
        </div>

        {/* Why Choose WORLD BUILDERS */}
        <div className="mt-16 rounded-3xl wb-card p-8 sm:p-12">
          <p className="wb-kicker">WHY CHOOSE WORLD BUILDERS</p>
          <h2 className="font-heading mt-3 text-3xl font-bold text-[var(--wb-text-primary)]">
            Built Without Generic Templates or Inflated Promises.
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Unified Multidisciplinary Practice",
                body: "3D design, full-stack engineering, e-commerce, SEO, and performance marketing built as one cohesive system.",
              },
              {
                title: "SEO-Indexable 3D Web Architecture",
                body: "Server-rendered HTML content and Schema.org metadata ensure every experience remains crawlable and fast.",
              },
              {
                title: "Transparent Portals & Ownership",
                body: "Track milestones, approve deliverables, inspect previews, and manage leads without technical friction.",
              },
            ].map((item) => (
              <div key={item.title} className="space-y-2">
                <ShieldCheck className="h-5 w-5 text-[#00D9FF]" />
                <h3 className="font-heading text-lg font-semibold text-[var(--wb-text-primary)]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--wb-text-secondary)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Team & Milestones — Only rendered when supplied via Admin */}
        {settings.teamMembers.length > 0 && (
          <div className="mt-16">
            <p className="wb-kicker">LEADERSHIP & TEAM</p>
            <h2 className="font-heading mt-3 text-3xl font-bold text-[var(--wb-text-primary)]">
              Meet the Builders
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {settings.teamMembers.map((m) => (
                <div key={m.id} className="rounded-3xl wb-card p-6">
                  <h3 className="font-heading text-lg font-bold text-[var(--wb-text-primary)]">
                    {m.name}
                  </h3>
                  <p className="text-xs font-mono text-[#00D9FF] mt-1">{m.role}</p>
                  <p className="mt-3 text-sm text-[var(--wb-text-secondary)]">{m.specialty}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {settings.milestones.length > 0 && (
          <div className="mt-16">
            <p className="wb-kicker">COMPANY MILESTONES</p>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {settings.milestones.map((ms) => (
                <div key={ms.id} className="rounded-3xl wb-card p-6">
                  <span className="font-mono text-xs text-[#00D9FF]">{ms.period}</span>
                  <h3 className="font-heading mt-2 text-lg font-bold text-[var(--wb-text-primary)]">
                    {ms.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--wb-text-secondary)]">{ms.summary}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="mt-16">
        <ProcessTimeline3D />
      </div>

      <section className="mx-auto max-w-5xl px-6 pt-12 text-center">
        <Link
          href="/start-project"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563FF] to-[#7C3AED] px-7 py-3.5 text-sm font-semibold text-white"
        >
          Start Building With Us
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
