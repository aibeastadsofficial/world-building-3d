import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";
import { ShowreelPlayer } from "@/components/showreel/ShowreelPlayer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Company Showreel",
  description:
    "Watch the WORLD BUILDERS 60–90 second cinematic company showreel spanning 3D web design, e-commerce, digital marketing, SEO, and creative branding.",
};

export default async function ShowreelPage() {
  const db = await readSnapshot();
  const activeShowreel =
    db.showreelVideos.find((v) => v.isActive) || db.showreelVideos[0];

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-6xl px-6">
        <p className="wb-kicker">CINEMATIC COMPANY SHOWREEL</p>
        <h1 className="font-heading mt-3 text-4xl sm:text-5xl font-bold tracking-tight text-[var(--wb-text-primary)]">
          {activeShowreel.title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm sm:text-base text-[var(--wb-text-secondary)]">
          {activeShowreel.description}
        </p>

        <div className="mt-10">
          <ShowreelPlayer showreel={activeShowreel} />
        </div>

        {/* Chapter Timeline Breakdown */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeShowreel.chapters.map((ch) => (
            <div key={ch.title} className="rounded-2xl wb-card p-5">
              <span className="font-mono text-xs text-[#00D9FF]">
                {ch.startSec}s – {ch.endSec}s
              </span>
              <h2 className="font-heading mt-1.5 text-base font-bold text-[var(--wb-text-primary)]">
                {ch.title}
              </h2>
              <p className="mt-1 text-xs text-[var(--wb-text-secondary)]">{ch.caption}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="font-heading text-xl sm:text-2xl font-bold wb-metallic-text">
            Your Vision. Our Technology. Unlimited Possibilities.
          </p>
          <Link
            href="/start-project"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-6 py-3 text-sm font-semibold text-white"
          >
            Start Your Project
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
