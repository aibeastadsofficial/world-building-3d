"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import type { TestimonialRecord } from "@/types/domain";

export function TestimonialsSection({ testimonials }: { testimonials: TestimonialRecord[] }) {
  const approved = testimonials.filter((t) => t.isApproved && t.isPublished);
  const [index, setIndex] = useState(0);

  // Per Section 17: Hide empty testimonial sections until real approved content is available.
  if (approved.length === 0) {
    return null;
  }

  const current = approved[index % approved.length];

  return (
    <section className="py-24 border-t border-[var(--wb-border)]">
      <div className="mx-auto max-w-5xl px-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="wb-kicker">VERIFIED CLIENT PERSPECTIVES</p>
            <h2 className="font-heading mt-2 text-3xl sm:text-4xl font-bold text-[var(--wb-text-primary)]">
              Client Stories & Outcomes
            </h2>
          </div>
          {approved.length > 1 && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + approved.length) % approved.length)}
                aria-label="Previous testimonial"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--wb-border)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % approved.length)}
                aria-label="Next testimonial"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--wb-border)]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div className="mt-8 rounded-3xl wb-card p-8 sm:p-10">
          <Quote className="h-8 w-8 text-[#00D9FF]/60" />
          <p className="font-heading mt-4 text-xl sm:text-2xl leading-relaxed text-[var(--wb-text-primary)]">
            “{current.quote}”
          </p>
          {current.verifiedOutcome && (
            <p className="mt-4 inline-block rounded-full bg-[#2563FF]/15 border border-[#2563FF]/40 px-4 py-1 text-xs font-medium text-[#00D9FF]">
              Verified Outcome: {current.verifiedOutcome}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--wb-border)] pt-5">
            <div className="flex items-center gap-3">
              {current.avatarUrl && (
                <img
                  src={current.avatarUrl}
                  alt={current.clientName}
                  className="h-11 w-11 rounded-full object-cover border border-[var(--wb-border)]"
                />
              )}
              <div>
                <p className="font-semibold text-sm text-[var(--wb-text-primary)]">
                  {current.clientName}
                </p>
                <p className="text-xs text-[var(--wb-text-secondary)]">
                  {current.roleTitle ? `${current.roleTitle}, ` : ""}
                  {current.companyName}
                </p>
              </div>
            </div>
            {current.projectSlug && (
              <Link
                href={`/portfolio/${current.projectSlug}`}
                className="text-xs font-semibold text-[#00D9FF] hover:underline"
              >
                View Referenced Project →
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
