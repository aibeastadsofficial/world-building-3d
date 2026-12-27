"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useAgencyStore } from "@/store/useAgencyStore";

const JourneySceneCanvas = dynamic(
  () => import("@/components/three/JourneySceneCanvas").then((m) => m.JourneySceneCanvas),
  { ssr: false }
);

const JOURNEY_SCENES = [
  {
    id: "website-development",
    chapter: "SCENE 01 / WEBSITE DESIGNING & DEVELOPMENT",
    headline: "We Turn Ideas Into Extraordinary Websites.",
    cta: "Explore Website Development",
    href: "/services/website-development",
    badge: "Responsive Multi-Device 3D Stage",
    description:
      "Wireframes assemble in mid-air into responsive flagship websites across desktop, tablet, and smartphone viewports.",
    points: [
      "Corporate & Business Websites",
      "3D Websites & Interactive Experiences",
      "Landing Pages & Portfolio Platforms",
      "Responsive Web Applications & Custom Builds",
    ],
  },
  {
    id: "ecommerce-development",
    chapter: "SCENE 02 / E-COMMERCE DEVELOPMENT",
    headline: "Build Your Store. Reach More Customers.",
    cta: "Launch Your Online Store",
    href: "/services/ecommerce-development",
    badge: "Spatial Storefront & Checkout",
    description:
      "3D products orbit into a live online storefront complete with product catalogue systems, cart interfaces, and order tracking.",
    points: [
      "Shopify & WooCommerce Development",
      "Custom Headless E-commerce Platforms",
      "Payment Gateway & Inventory Management",
      "Mobile Shopping & Order Tracking",
    ],
  },
  {
    id: "digital-marketing",
    chapter: "SCENE 03 / DIGITAL MARKETING",
    headline: "Turn Attention Into Business Growth.",
    cta: "Grow Your Business",
    href: "/services/digital-marketing",
    badge: "Demonstration Data — Campaign Command",
    description:
      "Campaign arcs travel across the digital globe connecting Google Ads, Meta campaigns, and creative visuals with targeted audience segments.",
    points: [
      "Facebook, Instagram & Google Ads",
      "Lead Generation & Audience Targeting",
      "Conversion Tracking & Marketing Automation",
      "Creative Advertisements (Sample Metrics)",
    ],
  },
  {
    id: "seo",
    chapter: "SCENE 04 / SEARCH ENGINE OPTIMIZATION",
    headline: "Be Found. Be Seen. Be Chosen.",
    cta: "Request an SEO Audit",
    href: "/services/seo",
    badge: "Technical Search Visibility",
    description:
      "An ascending digital staircase and technical SEO architecture illustrate how structured data, speed, and intent alignment build organic visibility—without fabricated ranking guarantees.",
    points: [
      "On-Page, Off-Page & Technical SEO",
      "Local SEO & Competitor Analysis",
      "Keyword Research & Content Optimization",
      "Website Speed & Search Reporting",
    ],
  },
  {
    id: "social-branding",
    chapter: "SCENE 05 / SOCIAL MEDIA & CREATIVE BRANDING",
    headline: "Make Your Brand Impossible to Ignore.",
    cta: "Explore Creative Services",
    href: "/services/branding-creative",
    badge: "Cinematic Vertical & Brand Gallery",
    description:
      "Floating smartphone reels, advertising posters, brand identity marks, and motion creatives glide in synchronized perspective.",
    points: [
      "Social Media Management & Instagram Reels",
      "Promotional Videos & Creative Strategy",
      "Brand Identity Design & Business Posters",
      "High-Impact Advertising Creatives",
    ],
  },
  {
    id: "digital-world-assembly",
    chapter: "SCENE 06 / DIGITAL WORLD ASSEMBLY",
    headline: "One Brand. Complete Digital Solutions.",
    cta: "Let's Build Your Digital World",
    href: "/start-project",
    badge: "Unified WORLD BUILDERS Ecosystem",
    description:
      "Website engineering, e-commerce, marketing, SEO, and creative branding converge into one interconnected digital ecosystem around your business.",
    points: [
      "Unified Design, Engineering & Growth",
      "Dedicated Client Portal & Admin Control",
      "SEO-Ready & Conversion-Engineered",
      "Built Around Your Business Goals",
    ],
  },
];

export function ScrollJourney3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useAgencyStore((s) => s.reducedMotion);
  const [activeScene, setActiveScene] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => {
          setProgress(self.progress);
          const idx = Math.min(
            JOURNEY_SCENES.length - 1,
            Math.floor(self.progress * JOURNEY_SCENES.length)
          );
          setActiveScene(idx);
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const current = JOURNEY_SCENES[activeScene];

  return (
    <section
      id="service-journey"
      ref={containerRef}
      className="relative border-t border-[var(--wb-border)] bg-[var(--wb-bg-primary)]"
    >
      <div className="mx-auto max-w-7xl px-6 py-20 lg:grid lg:grid-cols-12 lg:gap-10">
        {/* Sticky 3D Viewport (Right on Desktop, Top Sticky on Mobile) */}
        <div className="lg:col-span-7 lg:order-2 mb-10 lg:mb-0">
          <div className="sticky top-24 overflow-hidden rounded-3xl wb-card shadow-[0_24px_80px_rgba(5,5,7,0.5)]">
            <div className="flex items-center justify-between border-b border-[var(--wb-border)] px-5 py-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--wb-cyan)]">
                {current.badge}
              </span>
              <span className="font-mono text-[11px] text-[var(--wb-text-secondary)]">
                0{activeScene + 1} / 06
              </span>
            </div>

            <div className="h-[340px] sm:h-[460px] lg:h-[540px] w-full bg-[#050507]">
              <JourneySceneCanvas
                activeScene={activeScene}
                progress={progress}
                reducedMotion={reducedMotion}
              />
            </div>

            {/* Scene Jump Dots */}
            <div className="flex items-center justify-between gap-2 border-t border-[var(--wb-border)] px-5 py-3">
              <div className="flex items-center gap-2">
                {JOURNEY_SCENES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveScene(idx)}
                    aria-label={`Preview ${s.chapter}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeScene ? "w-8 bg-[#00D9FF]" : "w-2 bg-[var(--wb-border)]"
                    }`}
                  />
                ))}
              </div>
              <Link
                href={current.href}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#00D9FF] hover:underline"
              >
                {current.cta}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Scrolling Narrative Chapters */}
        <div className="lg:col-span-5 lg:order-1 space-y-12 lg:space-y-24 py-4">
          {JOURNEY_SCENES.map((scene, idx) => {
            const isActive = idx === activeScene;
            return (
              <div
                key={scene.id}
                onMouseEnter={() => setActiveScene(idx)}
                className={`rounded-3xl p-7 transition-all duration-300 border ${
                  isActive
                    ? "wb-card border-[#2563FF]/50 shadow-[0_0_40px_rgba(37,99,255,0.16)]"
                    : "border-[var(--wb-border)] opacity-75 hover:opacity-100"
                }`}
              >
                <p className="wb-kicker">{scene.chapter}</p>
                <h2 className="font-heading mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--wb-text-primary)]">
                  {scene.headline}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--wb-text-secondary)]">
                  {scene.description}
                </p>

                <ul className="mt-5 space-y-2">
                  {scene.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--wb-text-primary)]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00D9FF] mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6">
                  <Link
                    href={scene.href}
                    className="inline-flex items-center gap-2 rounded-full bg-[#2563FF]/15 border border-[#2563FF]/40 px-5 py-2.5 text-xs font-semibold text-[var(--wb-text-primary)] hover:bg-[#2563FF] hover:text-white transition"
                  >
                    {scene.cta}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
