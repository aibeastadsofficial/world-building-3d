import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";
import { BeforeAfterSlider } from "@/components/projects/BeforeAfterSlider";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const snapshot = await readSnapshot();
  const project = snapshot.projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const projectMaterials = snapshot.materials.filter((m) =>
    project.materialSlugs.includes(m.slug)
  );
  const related = snapshot.projects.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#777067] hover:text-[#30241C]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Portfolio
      </Link>

      <div className="mt-8 max-w-4xl">
        <div className="flex flex-wrap items-center gap-3">
          <span className="editorial-kicker">
            {project.category} · {project.location}
          </span>
          {project.isDemoContent && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#E8DFD1] border border-[#A79A88]/40 text-[10px] tracking-[0.14em] uppercase text-[#30241C]">
              Original Demonstration Concept
            </span>
          )}
        </div>
        <h1 className="mt-3 font-editorial text-4xl sm:text-6xl font-light text-[#30241C]">
          {project.title}
        </h1>
        <p className="mt-4 text-lg font-editorial italic text-[#795238]">
          {project.concept}
        </p>
        <p className="mt-4 text-base leading-relaxed text-[#222222]/85">
          {project.description}
        </p>
      </div>

      {/* Before & After Comparison */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 space-y-4">
          <p className="editorial-kicker">Before &amp; After Spatial Transformation</p>
          <BeforeAfterSlider
            beforeUrl={project.beforeImageUrl}
            afterUrl={project.afterImageUrl}
            title={project.title}
          />
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/35 space-y-4">
            <p className="editorial-kicker">Material Selections</p>
            <div className="space-y-3">
              {projectMaterials.map((mat) => (
                <div key={mat.id} className="flex items-center gap-3">
                  <span
                    className="w-8 h-8 rounded-lg border border-[#30241C]/20 shrink-0"
                    style={{ backgroundColor: mat.hexColor }}
                  />
                  <div>
                    <p className="text-sm font-medium text-[#30241C]">{mat.name}</p>
                    <p className="text-[11px] uppercase tracking-wider text-[#777067]">
                      {mat.category}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {project.areaSqFt && (
              <p className="pt-3 border-t border-[#A79A88]/30 text-xs text-[#777067]">
                Conceptual Footprint: <strong className="text-[#30241C]">{project.areaSqFt} sq ft</strong>
              </p>
            )}
          </div>

          <Link
            href="/contact#booking"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.16em] uppercase hover:bg-[#795238] transition"
          >
            Commission a Similar Space
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Floor Plan & Gallery */}
      <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-3">
          <p className="editorial-kicker">Architectural Floor Plan</p>
          <img
            src={project.floorPlanUrl}
            alt={`${project.title} floor plan`}
            className="w-full rounded-2xl border border-[#A79A88]/35 bg-[#F7F1E7]"
          />
        </div>
        <div className="lg:col-span-6 space-y-3">
          <p className="editorial-kicker">Gallery Views</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {project.galleryUrls.map((url, idx) => (
              <img
                key={`${url}-${idx}`}
                src={url}
                alt={`${project.title} view ${idx + 1}`}
                className="w-full aspect-[4/3] object-cover rounded-2xl border border-[#A79A88]/35 bg-[#E8DFD1]"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Related Projects */}
      <div className="mt-20 pt-12 border-t border-[#A79A88]/35">
        <p className="editorial-kicker">Related Projects</p>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {related.map((rel) => (
            <Link
              key={rel.id}
              href={`/projects/${rel.slug}`}
              className="p-5 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/35 hover:border-[#795238] transition"
            >
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#777067]">
                {rel.category}
              </p>
              <h2 className="mt-1 font-editorial text-2xl text-[#30241C]">{rel.title}</h2>
              <p className="mt-2 text-xs text-[#777067]">{rel.concept}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
