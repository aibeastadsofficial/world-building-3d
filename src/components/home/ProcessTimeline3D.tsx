"use client";

import React, { useState } from "react";
import { Compass, Cpu, Layers, Rocket, TrendingUp, Zap } from "lucide-react";

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Discover",
    icon: Compass,
    description:
      "Understand your business model, requirements, commercial goals, competitive landscape, and target audience.",
  },
  {
    step: "02",
    title: "Strategize",
    icon: Layers,
    description:
      "Develop a clear digital architecture, search & marketing strategy, and phased execution roadmap.",
  },
  {
    step: "03",
    title: "Design",
    icon: SparkIcon,
    description:
      "Craft bespoke UI/UX systems, 3D visual direction, brand touchpoints, and interactive prototypes.",
  },
  {
    step: "04",
    title: "Develop",
    icon: Cpu,
    description:
      "Engineer responsive, scalable, accessible full-stack web applications, storefronts, and portals.",
  },
  {
    step: "05",
    title: "Launch",
    icon: Rocket,
    description:
      "Run cross-device QA, speed optimization, structured SEO checks, and deploy into production.",
  },
  {
    step: "06",
    title: "Grow",
    icon: TrendingUp,
    description:
      "Execute agreed marketing campaigns, technical SEO, analytics tracking, and continuous optimization.",
  },
];

function SparkIcon(props: React.SVGProps<SVGSVGElement>) {
  return <Zap {...props} />;
}

export function ProcessTimeline3D() {
  const [active, setActive] = useState(0);

  return (
    <section className="relative py-24 border-t border-[var(--wb-border)] bg-[var(--wb-bg-secondary)]/30">
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-3xl">
          <p className="wb-kicker">OUR WORKING PROCESS</p>
          <h2 className="font-heading mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-[var(--wb-text-primary)]">
            Six Precision Stages From Vision to Growth.
          </h2>
        </div>

        {/* Glowing Digital Pathway */}
        <div className="relative mt-14">
          <div className="hidden lg:block absolute top-11 inset-x-10 h-[2px] bg-gradient-to-r from-[#2563FF] via-[#00D9FF] to-[#7C3AED] opacity-40" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {PROCESS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === active;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActive(idx)}
                  onMouseEnter={() => setActive(idx)}
                  className={`group text-left relative rounded-3xl wb-card p-5 transition-all duration-300 ${
                    isSelected
                      ? "border-[#00D9FF]/70 -translate-y-1.5 shadow-[0_14px_40px_rgba(37,99,255,0.22)]"
                      : "hover:border-[#2563FF]/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563FF]/25 to-[#7C3AED]/25 border border-[#00D9FF]/35 text-[#00D9FF]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs text-[var(--wb-text-secondary)]">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="font-heading mt-4 text-lg font-bold text-[var(--wb-text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--wb-text-secondary)]">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
