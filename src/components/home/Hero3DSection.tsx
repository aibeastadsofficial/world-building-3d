"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useAgencyStore } from "@/store/useAgencyStore";
import type { WebsiteSettings } from "@/types/domain";

const HeroGlobeCanvas = dynamic(
  () => import("@/components/three/HeroGlobeCanvas").then((m) => m.HeroGlobeCanvas),
  { ssr: false }
);

export function Hero3DSection({ settings }: { settings: WebsiteSettings }) {
  const setShowreelOpen = useAgencyStore((s) => s.setShowreelOpen);
  const reducedMotion = useAgencyStore((s) => s.reducedMotion);

  return (
    <section className="relative min-h-screen w-full overflow-hidden pt-24 pb-16 flex items-center">
      {/* Subtle Controlled Ambient Lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="wb-aurora-glow absolute -top-32 left-1/4 h-[520px] w-[520px] rounded-full bg-[#2563FF]/18 blur-[140px]" />
        <div className="wb-aurora-glow absolute bottom-0 right-1/5 h-[460px] w-[460px] rounded-full bg-[#7C3AED]/16 blur-[140px]" />
        <div className="wb-grid-bg absolute inset-0 opacity-60" />
      </div>

      {/* Interactive 3D Globe & Floating Devices Canvas */}
      <div className="absolute inset-0 z-0 opacity-90">
        <HeroGlobeCanvas reducedMotion={reducedMotion} />
      </div>

      {/* Editorial Foreground */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 w-full pointer-events-none">
        <div className="max-w-3xl space-y-6 pointer-events-auto">
          <div className="inline-flex items-center gap-2 rounded-full wb-glass px-4 py-1.5 text-xs font-medium text-[var(--wb-cyan)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{settings.primaryTagline}</span>
          </div>

          <h1 className="font-heading text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.04] text-[var(--wb-text-primary)]">
            {settings.heroHeadline}
          </h1>

          <p className="font-sans max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--wb-text-secondary)]">
            {settings.heroDescription}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <MagneticButton href="/portfolio" variant="primary">
              Explore Our Work
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
            <MagneticButton href="/start-project" variant="secondary">
              Start Your Project
            </MagneticButton>
            <MagneticButton onClick={() => setShowreelOpen(true)} variant="ghost">
              <Play className="h-4 w-4 text-[#00D9FF]" />
              Watch Showreel
            </MagneticButton>
          </div>

          <div className="pt-6 flex flex-wrap items-center gap-x-8 gap-y-2 text-xs font-mono uppercase tracking-[0.2em] text-[var(--wb-text-secondary)]">
            <span>{settings.secondaryTagline}</span>
            <span className="text-[#00D9FF]">Interactive 3D WebGL • Mouse Parallax Active</span>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="pointer-events-none absolute bottom-6 inset-x-0 flex justify-center">
        <Link
          href="#service-journey"
          className="pointer-events-auto inline-flex flex-col items-center gap-2 text-[11px] font-mono uppercase tracking-[0.24em] text-[var(--wb-text-secondary)] hover:text-[#00D9FF] transition"
        >
          <span>Scroll To Enter The 3D Journey</span>
          <span className="h-7 w-[1px] bg-gradient-to-b from-[#00D9FF] to-transparent" />
        </Link>
      </div>
    </section>
  );
}
