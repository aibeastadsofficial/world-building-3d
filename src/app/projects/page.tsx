import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export default async function ProjectsIndexPage() {
  const snapshot = await readSnapshot();

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
      <div className="max-w-3xl">
        <p className="editorial-kicker">Interior Design Portfolio</p>
        <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-light text-[#30241C]">
          Architectural Spaces &amp; Concept Studies
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#777067] leading-relaxed">
          Explore our curated residential, culinary, corporate, and commercial interior concepts. Demonstration concepts are clearly marked until client-authorized photography is uploaded via the Studio Admin.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {snapshot.projects.map((project) => (
          <Link
            key={project.id}
            href={`/projects/${project.slug}`}
            className="group bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/35 overflow-hidden flex flex-col justify-between hover:border-[#795238] transition shadow-sm"
          >
            <div>
              <div className="aspect-[4/3] bg-[#E8DFD1] overflow-hidden relative">
                <img
                  src={project.heroImageUrl}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                {project.isDemoContent && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#30241C]/80 text-[#F7F1E7] text-[10px] tracking-[0.14em] uppercase">
                    Demo Concept
                  </span>
                )}
              </div>
              <div className="p-6">
                <p className="editorial-kicker">
                  {project.category} · {project.location}
                </p>
                <h2 className="mt-1.5 font-editorial text-2xl text-[#30241C]">
                  {project.title}
                </h2>
                <p className="mt-2 text-xs text-[#777067] leading-relaxed">
                  {project.concept}
                </p>
              </div>
            </div>
            <div className="px-6 pb-5 pt-2 flex items-center justify-between text-xs text-[#795238]">
              <span>{project.areaSqFt ? `${project.areaSqFt} sq ft` : "Concept Study"}</span>
              <span className="inline-flex items-center gap-1 uppercase tracking-[0.14em]">
                Inspect Project <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
