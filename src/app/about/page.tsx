import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublicSettings } from "@/lib/db/store";
import { WbLogo } from "@/components/brand/WbLogo";

export const dynamic = "force-dynamic";

const VALUES = [
  {
    title: "Architectural Clarity",
    body: "Every furniture silhouette and interior elevation begins with proportion, natural daylight sightlines, and uncluttered spatial rhythm.",
  },
  {
    title: "Honest Materiality",
    body: "We work with natural black walnut, quarter-sawn oak, veined marble, full-grain aniline leather, bouclé tweed, and hand-tensioned cane.",
  },
  {
    title: "Client-Centred Tailoring",
    body: "Dimensions, upholstery tones, storage compartments, and acoustic textures are calibrated around how you live and work.",
  },
];

const TEAM_ROLES = [
  {
    role: "Principal Interior Architect",
    name: "[Studio Lead Name Placeholder]",
    focus: "Spatial architecture, daylighting, and residential masterplanning.",
  },
  {
    role: "Head of Bespoke Furniture & Joinery",
    name: "[Workshop Director Placeholder]",
    focus: "Timber craftsmanship, ergonomic upholstery, and material engineering.",
  },
  {
    role: "Senior Materials & FF&E Curator",
    name: "[Materials Curator Placeholder]",
    focus: "Stone, textile, brass, and tactile surface sourcing.",
  },
];

export default async function AboutPage() {
  const settings = await getPublicSettings();

  return (
    <div className="pt-28 pb-24 bg-[#F2EBDD]">
      <section className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12 py-12 lg:py-16">
        <div className="max-w-3xl">
          <p className="editorial-kicker">About Absolute Interiors (WB)</p>
          <h1 className="mt-3 font-editorial text-5xl sm:text-6xl lg:text-7xl font-light text-[#30241C] leading-[1.05]">
            {settings.aboutHeadline}
          </h1>
          <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#222222]/85">
            {settings.aboutIntro}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-[#F7F1E7] rounded-3xl border border-[#A79A88]/35 p-8 sm:p-12">
          <div className="lg:col-span-6 space-y-5">
            <WbLogo variant="dark" />
            <h2 className="font-editorial text-3xl text-[#30241C]">
              Design Philosophy &amp; Craftsmanship
            </h2>
            <p className="text-sm leading-relaxed text-[#777067]">
              {settings.aboutPhilosophy}
            </p>
            <p className="text-sm leading-relaxed text-[#777067]">
              {settings.aboutCraftsmanship}
            </p>
          </div>
          <div className="lg:col-span-6">
            <img
              src="/images/projects/apartment-after.svg"
              alt="Absolute Interiors Architectural Concept"
              className="w-full rounded-2xl border border-[#A79A88]/30 bg-[#E8DFD1]"
            />
          </div>
        </div>

        {/* Brand Values */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          {VALUES.map((v, idx) => (
            <div
              key={v.title}
              className="p-7 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/35"
            >
              <span className="font-bodoni text-2xl text-[#795238]">0{idx + 1}</span>
              <h3 className="mt-3 font-editorial text-2xl text-[#30241C]">
                {v.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#777067]">
                {v.body}
              </p>
            </div>
          ))}
        </div>

        {/* Design Team (Editable Placeholders — no fabricated claims) */}
        <div className="mt-20 pt-14 border-t border-[#A79A88]/35">
          <p className="editorial-kicker">Studio Leadership</p>
          <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#30241C]">
            Design &amp; Craftsmanship Team
          </h2>
          <p className="mt-2 text-xs text-[#777067]">
            Verified leadership biographies can be updated directly as company details are finalized.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {TEAM_ROLES.map((member) => (
              <div
                key={member.role}
                className="p-6 rounded-2xl bg-[#E8DFD1]/70 border border-[#A79A88]/35 space-y-2"
              >
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#795238]">
                  {member.role}
                </p>
                <h3 className="font-editorial text-2xl text-[#30241C]">
                  {member.name}
                </h3>
                <p className="text-sm text-[#777067]">{member.focus}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-wrap gap-4">
          <Link
            href="/contact#booking"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.16em] uppercase hover:bg-[#795238] transition"
          >
            Book a Consultation
            <ArrowUpRight className="w-4 h-4" />
          </Link>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#30241C]/40 text-[#30241C] text-xs tracking-[0.16em] uppercase hover:bg-[#E8DFD1] transition"
          >
            Explore Furniture Collection
          </Link>
        </div>
      </section>
    </div>
  );
}
