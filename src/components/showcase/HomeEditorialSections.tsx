"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Box, Eye, MessageSquareQuote, Sparkles } from "lucide-react";
import { useShowcaseStore } from "@/store/useShowcaseStore";
import { QuotationModal } from "@/components/modals/QuotationModal";
import { ProductViewerModal } from "@/components/three/ProductViewerModal";
import { ConsultationForm } from "@/components/forms/ConsultationForm";
import type {
  MaterialItem,
  ProductItem,
  ProjectItem,
  ServiceItem,
  SiteSettings,
} from "@/types/domain";

const PROCESS_STAGES = [
  {
    step: "01",
    title: "Consultation",
    desc: "Understanding your architectural floor plan, lifestyle rituals, daylight orientation, and spatial aspirations.",
  },
  {
    step: "02",
    title: "Concept Development",
    desc: "Translating mood, proportion, and heritage references into a cohesive editorial design narrative.",
  },
  {
    step: "03",
    title: "Space Planning",
    desc: "Precision zoning of circulation paths, sightlines, bespoke millwork volumes, and seating balance.",
  },
  {
    step: "04",
    title: "Material Selection",
    desc: "Curating physical walnut, veined marble, bouclé tweed, cane webbing, and brushed brass sample boards.",
  },
  {
    step: "05",
    title: "3D Visualization",
    desc: "Interactive photorealistic spatial previews and bespoke furniture studies prior to fabrication.",
  },
  {
    step: "06",
    title: "Execution and Handover",
    desc: "Craftsman fabrication, site supervision, acoustic styling, and white-glove turnkey placement.",
  },
];

interface HomeEditorialSectionsProps {
  products: ProductItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
  materials: MaterialItem[];
  settings: SiteSettings;
}

export function HomeEditorialSections({
  products,
  services,
  projects,
  materials,
  settings,
}: HomeEditorialSectionsProps) {
  const openViewerModal = useShowcaseStore((s) => s.openViewerModal);
  const openQuotationModal = useShowcaseStore((s) => s.openQuotationModal);
  const setGlobalMaterialPreview = useShowcaseStore((s) => s.setGlobalMaterialPreview);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialItem>(materials[0]);

  const featuredProducts = products.slice(0, 6);
  const featuredProjects = projects.slice(0, 3);

  return (
    <div className="bg-[#F2EBDD] text-[#222222]">
      {/* 18. Interior Design Services — "Spaces Designed Around You" */}
      <section
        id="services-showcase"
        className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12 py-20 lg:py-28 border-t border-[#A79A88]/30"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div>
            <p className="editorial-kicker">Interior Architecture &amp; Spatial Services</p>
            <h2 className="mt-3 font-editorial text-4xl sm:text-5xl lg:text-6xl font-light text-[#30241C]">
              Spaces Designed Around You
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#30241C] border-b border-[#30241C]/40 pb-1 hover:text-[#795238] self-start"
          >
            View All 10 Services
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
          {services.map((srv, idx) => (
            <motion.div
              key={srv.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.25) }}
              className="group bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/30 overflow-hidden flex flex-col justify-between hover:border-[#795238]/60 transition"
            >
              <Link href={`/services/${srv.slug}`} className="block">
                <div className="aspect-[4/3] overflow-hidden bg-[#E8DFD1]">
                  <img
                    src={srv.heroImageUrl}
                    alt={srv.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-5">
                  <span className="text-[10px] tracking-[0.22em] uppercase text-[#777067]">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-1.5 font-editorial text-xl text-[#30241C] group-hover:text-[#795238] transition">
                    {srv.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#777067]">
                    {srv.tagline}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 19. Curated Furniture Collection Preview */}
      <section className="bg-[#E8DFD1]/70 border-y border-[#A79A88]/30 py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <p className="editorial-kicker">Bespoke Furniture Atelier</p>
              <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-light text-[#30241C]">
                Signature Furniture Editions
              </h2>
            </div>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.16em] uppercase hover:bg-[#795238] transition self-start"
            >
              Explore Full Collection ({products.length})
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/35 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-lg transition"
              >
                <div>
                  <div className="aspect-[4/3] bg-[#F2EBDD] p-4 overflow-hidden">
                    <img
                      src={product.heroImageUrl}
                      alt={product.name}
                      className="w-full h-full object-contain hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6">
                    <p className="editorial-kicker">{product.categoryName}</p>
                    <h3 className="mt-1.5 font-editorial text-2xl text-[#30241C]">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-xs text-[#777067] line-clamp-2">
                      {product.upholsterySummary}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      {product.variants.map((v) => (
                        <span
                          key={v.id}
                          title={v.name}
                          className="w-4 h-4 rounded-full border border-[#30241C]/25"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openViewerModal(product)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#30241C] text-[#F7F1E7] text-[11px] tracking-[0.14em] uppercase hover:bg-[#795238] transition"
                  >
                    <Box className="w-3.5 h-3.5" />
                    View in 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => openQuotationModal(product)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#A79A88]/50 text-[#30241C] text-[11px] tracking-[0.14em] uppercase hover:bg-[#E8DFD1] transition"
                  >
                    <MessageSquareQuote className="w-3.5 h-3.5" />
                    Quote
                  </button>
                  <Link
                    href={`/collections?product=${product.slug}`}
                    className="inline-flex items-center gap-1 px-3 py-2 text-[11px] tracking-[0.12em] uppercase text-[#777067] hover:text-[#30241C]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 21. Interactive Materials & Finishes Library */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="editorial-kicker">Tactile Swatch Archive</p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-light text-[#30241C]">
              Materials &amp; Finishes Library
            </h2>
            <p className="text-sm leading-relaxed text-[#777067]">
              Select any physical swatch to inspect its surface characteristics and synchronize supported 3D furniture finishes across the showroom.
            </p>

            {selectedMaterial && (
              <div className="mt-6 p-6 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/40 space-y-4">
                <div className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 rounded-xl border border-[#30241C]/20 shadow-inner shrink-0"
                    style={{ backgroundColor: selectedMaterial.hexColor }}
                  />
                  <div>
                    <span className="editorial-kicker">{selectedMaterial.category}</span>
                    <h3 className="font-editorial text-2xl text-[#30241C]">
                      {selectedMaterial.name}
                    </h3>
                  </div>
                </div>
                <p className="text-sm text-[#222222]/85 leading-relaxed">
                  {selectedMaterial.description}
                </p>
                <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[#A79A88]/30">
                  <div>
                    <span className="text-[#777067] uppercase tracking-wider block">Origin</span>
                    <span className="text-[#30241C] font-medium">{selectedMaterial.origin}</span>
                  </div>
                  <div>
                    <span className="text-[#777067] uppercase tracking-wider block">Finish</span>
                    <span className="text-[#30241C] font-medium">
                      Roughness {Math.round(selectedMaterial.roughness * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            )}

            <Link
              href="/materials"
              className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#30241C] border-b border-[#30241C]/40 pb-1 hover:text-[#795238]"
            >
              Open Full Material Library
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {materials.map((mat) => {
              const active = selectedMaterial?.id === mat.id;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => {
                    setSelectedMaterial(mat);
                    setGlobalMaterialPreview(mat.slug, mat.hexColor);
                  }}
                  className={`text-left p-3.5 rounded-2xl border transition flex flex-col gap-3 ${
                    active
                      ? "bg-[#F7F1E7] border-[#164B9B] shadow-md"
                      : "bg-[#F7F1E7]/70 border-[#A79A88]/35 hover:border-[#795238]"
                  }`}
                >
                  <div
                    className="w-full aspect-square rounded-xl border border-[#30241C]/15 shadow-inner"
                    style={{ backgroundColor: mat.hexColor }}
                  />
                  <div>
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#777067]">
                      {mat.category}
                    </p>
                    <p className="font-editorial text-lg text-[#30241C] leading-tight">
                      {mat.name}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 20. Interior Design Portfolio Preview */}
      <section className="bg-[#30241C] text-[#F7F1E7] py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#C9B8A1]">
                Architectural Portfolio (Demonstration Concepts)
              </p>
              <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-light">
                Curated Interior Environments
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#C9B8A1]/50 text-[#F7F1E7] text-xs tracking-[0.16em] uppercase hover:bg-[#795238] transition self-start"
            >
              Explore All Projects
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {featuredProjects.map((proj) => (
              <Link
                key={proj.id}
                href={`/projects/${proj.slug}`}
                className="group rounded-2xl overflow-hidden border border-[#C9B8A1]/20 bg-[#3B2D23] hover:border-[#C9B8A1]/60 transition"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E8DFD1]">
                  <img
                    src={proj.heroImageUrl}
                    alt={proj.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-6">
                  <p className="text-[10px] tracking-[0.22em] uppercase text-[#C9B8A1]">
                    {proj.category} · {proj.location}
                  </p>
                  <h3 className="mt-2 font-editorial text-2xl text-[#F7F1E7]">
                    {proj.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#C9B8A1] line-clamp-2">
                    {proj.concept}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 24. Six-Stage Interior Design Process */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="max-w-2xl mb-14">
          <p className="editorial-kicker">Studio Methodology</p>
          <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-light text-[#30241C]">
            Six Disciplined Stages From Sketch to Handover
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROCESS_STAGES.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="relative p-7 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/35"
            >
              <div className="flex items-center justify-between">
                <span className="font-bodoni text-3xl text-[#795238]">{item.step}</span>
                <span className="h-[1px] flex-1 mx-4 bg-[#A79A88]/40" />
                <Sparkles className="w-4 h-4 text-[#A79A88]" />
              </div>
              <h3 className="mt-4 font-editorial text-2xl text-[#30241C]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#777067]">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 23. Brand Story Teaser */}
      <section className="bg-[#E8DFD1] border-y border-[#A79A88]/30 py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="editorial-kicker">About Absolute Interiors</p>
          <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-light text-[#30241C]">
            {settings.aboutHeadline}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#222222]/85">
            {settings.aboutPhilosophy}
          </p>
          <div className="mt-8">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#30241C]/40 text-xs tracking-[0.18em] uppercase text-[#30241C] hover:bg-[#30241C] hover:text-[#F7F1E7] transition"
            >
              Read Our Studio Philosophy
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 22. Embedded Consultation Booking System */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="editorial-kicker">Private Design Consultation</p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-light text-[#30241C]">
              Begin Your Interior Architecture Journey
            </h2>
            <p className="text-sm leading-relaxed text-[#777067]">
              Share your property details, preferred date, and optional floor plans or reference images. All submissions are securely stored in our studio database before confirmation.
            </p>
            <div className="p-6 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/35 space-y-3 text-xs text-[#777067]">
              <p className="uppercase tracking-[0.16em] text-[#30241C] font-medium">
                What to Expect
              </p>
              <p>• Architectural layout &amp; daylight review</p>
              <p>• Tactile timber, leather &amp; fabric swatch consultation</p>
              <p>• Custom furniture sizing &amp; turnkey budget framing</p>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ConsultationForm whatsappNumber={settings.whatsappNumber} />
          </div>
        </div>
      </section>

      {/* Global Interactive Modals */}
      <ProductViewerModal />
      <QuotationModal />
    </div>
  );
}
