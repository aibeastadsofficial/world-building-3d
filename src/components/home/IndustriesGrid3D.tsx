"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { INDUSTRIES_WE_SERVE } from "@/lib/industries";

export function IndustriesGrid3D() {
  return (
    <section className="py-24 border-t border-[var(--wb-border)]">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="wb-kicker">INDUSTRIES WE SERVE</p>
            <h2 className="font-heading mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-[var(--wb-text-primary)]">
              Tailored Digital Worlds Across 14 Sectors.
            </h2>
          </div>
          <Link
            href="/start-project"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#00D9FF] hover:underline"
          >
            Configure For Your Industry
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {INDUSTRIES_WE_SERVE.map((ind) => (
            <div
              key={ind.slug}
              className="group relative rounded-3xl wb-card p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#2563FF]/50 hover:shadow-[0_18px_48px_rgba(37,99,255,0.16)]"
            >
              <div
                className="h-1.5 w-12 rounded-full mb-4"
                style={{ backgroundColor: ind.accentColor }}
              />
              <h3 className="font-heading text-lg font-bold text-[var(--wb-text-primary)]">
                {ind.name}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[var(--wb-text-secondary)]">
                <strong className="text-[var(--wb-text-primary)] font-medium">Web Concept:</strong>{" "}
                {ind.websiteConcept}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[var(--wb-text-secondary)]">
                <strong className="text-[var(--wb-text-primary)] font-medium">Growth:</strong>{" "}
                {ind.marketingSolution}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {ind.recommendedStack.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--wb-border)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--wb-text-secondary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-5 pt-3 border-t border-[var(--wb-border)]">
                <Link
                  href={`/start-project?category=${encodeURIComponent(ind.name)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00D9FF] group-hover:translate-x-0.5 transition"
                >
                  Request {ind.name} Proposal
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
