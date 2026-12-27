import React from "react";
import Link from "next/link";
import { ArrowUpRight, Globe2, Layers, LineChart, ShoppingBag, Sparkles, Terminal } from "lucide-react";
import { getPublicSettings, readSnapshot } from "@/lib/db/store";
import { CinematicOpening } from "@/components/three/CinematicOpening";
import { Hero3DSection } from "@/components/home/Hero3DSection";
import { ScrollJourney3D } from "@/components/home/ScrollJourney3D";
import { Portfolio3DShowcase } from "@/components/home/Portfolio3DShowcase";
import { ProcessTimeline3D } from "@/components/home/ProcessTimeline3D";
import { IndustriesGrid3D } from "@/components/home/IndustriesGrid3D";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, db] = await Promise.all([getPublicSettings(), readSnapshot()]);
  const publishedPortfolio = db.portfolioItems.filter((p) => p.isPublished);

  return (
    <>
      <CinematicOpening />

      <Hero3DSection settings={settings} />

      {/* Futuristic Editorial Bento Capabilities Strip */}
      <section className="py-20 border-t border-[var(--wb-border)]">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-3xl">
            <p className="wb-kicker">ARCHITECTURAL DIGITAL SOLUTIONS</p>
            <h2 className="font-heading mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-[var(--wb-text-primary)]">
              {settings.primaryTagline}
            </h2>
            <p className="mt-4 text-base text-[var(--wb-text-secondary)] leading-relaxed">
              {settings.brandDescription}
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-12">
            <Link
              href="/services/website-development"
              className="md:col-span-7 group rounded-3xl wb-card p-8 transition hover:border-[#2563FF]/60"
            >
              <Globe2 className="h-7 w-7 text-[#00D9FF]" />
              <h3 className="font-heading mt-5 text-2xl font-bold text-[var(--wb-text-primary)] group-hover:text-[#00D9FF] transition">
                Website Designing & 3D Development
              </h3>
              <p className="mt-2 text-sm text-[var(--wb-text-secondary)] leading-relaxed">
                Corporate flagships, interactive Three.js / WebGL product worlds, landing pages, and scalable full-stack web applications.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#00D9FF]">
                Explore Web Engineering <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/services/ecommerce-development"
              className="md:col-span-5 group rounded-3xl wb-card p-8 transition hover:border-[#7C3AED]/60"
            >
              <ShoppingBag className="h-7 w-7 text-[#7C3AED]" />
              <h3 className="font-heading mt-5 text-2xl font-bold text-[var(--wb-text-primary)] group-hover:text-[#7C3AED] transition">
                E-commerce Platforms
              </h3>
              <p className="mt-2 text-sm text-[var(--wb-text-secondary)] leading-relaxed">
                Shopify, WooCommerce, and headless storefronts with 3D previews, payment gateways, and order tracking.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED]">
                Launch Storefront <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/services/digital-marketing"
              className="md:col-span-4 group rounded-3xl wb-card p-7 transition hover:border-[#2563FF]/60"
            >
              <LineChart className="h-6 w-6 text-[#2563FF]" />
              <h3 className="font-heading mt-4 text-xl font-bold text-[var(--wb-text-primary)]">
                Digital & Performance Marketing
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[var(--wb-text-secondary)] leading-relaxed">
                Google Ads, Meta campaigns, audience targeting, and conversion tracking.
              </p>
            </Link>

            <Link
              href="/services/seo"
              className="md:col-span-4 group rounded-3xl wb-card p-7 transition hover:border-[#00D9FF]/60"
            >
              <Terminal className="h-6 w-6 text-[#00D9FF]" />
              <h3 className="font-heading mt-4 text-xl font-bold text-[var(--wb-text-primary)]">
                Search Engine Optimization
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[var(--wb-text-secondary)] leading-relaxed">
                Technical SEO, local discovery, Schema.org structure, and Core Web Vitals tuning.
              </p>
            </Link>

            <Link
              href="/services/branding-creative"
              className="md:col-span-4 group rounded-3xl wb-card p-7 transition hover:border-[#7C3AED]/60"
            >
              <Sparkles className="h-6 w-6 text-[#7C3AED]" />
              <h3 className="font-heading mt-4 text-xl font-bold text-[var(--wb-text-primary)]">
                Social Media & Branding
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[var(--wb-text-secondary)] leading-relaxed">
                Brand identity systems, reels, promotional videos, and advertising creatives.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* 6-Scene Scroll-Controlled 3D Journey */}
      <ScrollJourney3D />

      {/* Curved 3D Portfolio Showcase */}
      <Portfolio3DShowcase items={publishedPortfolio} />

      {/* Working Process 6-Stage Timeline */}
      <ProcessTimeline3D />

      {/* 14 Industries Grid */}
      <IndustriesGrid3D />

      {/* Approved Testimonials (auto-hidden if none published yet) */}
      <TestimonialsSection testimonials={db.testimonials} />

      {/* Final Cinematic Call to Action */}
      <section className="relative py-28 border-t border-[var(--wb-border)] overflow-hidden">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <div className="h-96 w-96 rounded-full bg-[#2563FF]/20 blur-[140px]" />
        </div>
        <div className="relative mx-auto max-w-5xl px-6 text-center">
          <p className="wb-kicker">ONE BRAND. COMPLETE DIGITAL SOLUTIONS.</p>
          <h2 className="font-creative wb-metallic-text mt-4 text-4xl sm:text-6xl font-bold tracking-tight">
            Let&apos;s Build Your Digital World.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base text-[var(--wb-text-secondary)]">
            Configure your project requirements step-by-step—from 3D website design and e-commerce stores to SEO and performance marketing—or explore our transparent packages.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/start-project"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563FF] to-[#7C3AED] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_32px_rgba(37,99,255,0.45)] hover:shadow-[0_0_44px_rgba(0,217,255,0.6)] transition"
            >
              Start Your Project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full wb-glass px-7 py-3.5 text-sm font-semibold text-[var(--wb-text-primary)] hover:border-[#00D9FF]/60 transition"
            >
              <Layers className="h-4 w-4 text-[#00D9FF]" />
              View Packages
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
