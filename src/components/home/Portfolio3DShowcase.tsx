"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Laptop,
  Maximize2,
  Smartphone,
  Tablet,
  X,
} from "lucide-react";
import { PORTFOLIO_CATEGORIES, type PortfolioItemRecord } from "@/types/domain";

const DevicePreview3D = dynamic(
  () => import("@/components/three/DevicePreview3D").then((m) => m.DevicePreview3D),
  { ssr: false }
);

export function Portfolio3DShowcase({
  items,
  showAllCategories = false,
}: {
  items: PortfolioItemRecord[];
  showAllCategories?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewItem, setPreviewItem] = useState<PortfolioItemRecord | null>(null);
  const [deviceMode, setDeviceMode] = useState<"laptop" | "tablet" | "mobile">("laptop");
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; scrollLeft: number } | null>(null);

  const categories = useMemo(() => {
    if (showAllCategories) return ["All", ...PORTFOLIO_CATEGORIES];
    const present = Array.from(new Set(items.map((i) => i.industry)));
    return ["All", ...present];
  }, [items, showAllCategories]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return items;
    return items.filter((i) => i.industry === selectedCategory);
  }, [items, selectedCategory]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    dragStart.current = { x: e.clientX, scrollLeft: trackRef.current.scrollLeft };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current || !trackRef.current) return;
    const dx = e.clientX - dragStart.current.x;
    trackRef.current.scrollLeft = dragStart.current.scrollLeft - dx;
  };

  const onPointerUp = () => {
    dragStart.current = null;
  };

  return (
    <section className="relative py-24 border-t border-[var(--wb-border)] overflow-hidden">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="wb-kicker">3D DIGITAL EXHIBITION GALLERY</p>
            <h2 className="font-heading mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-[var(--wb-text-primary)]">
              Interactive Portfolio Showcase
            </h2>
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-[var(--wb-text-secondary)]">
              Drag horizontally or click any exhibition piece to inspect responsive 3D device previews. Sample projects below are clearly labelled as concept demonstrations until agency case studies are added in Admin.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              aria-label="Previous project"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--wb-border)] hover:border-[#00D9FF] transition"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(filtered.length - 1, i + 1))}
              aria-label="Next project"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--wb-border)] hover:border-[#00D9FF] transition"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setActiveIndex(0);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                selectedCategory === cat
                  ? "bg-[#2563FF] text-white shadow-[0_0_20px_rgba(37,99,255,0.4)]"
                  : "wb-card text-[var(--wb-text-secondary)] hover:text-[var(--wb-text-primary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Drag-to-Scroll Curved 3D Exhibition Carousel */}
        {filtered.length === 0 ? (
          <div className="mt-12 rounded-3xl wb-card p-10 text-center">
            <p className="font-heading text-xl font-semibold text-[var(--wb-text-primary)]">
              No projects published yet in {selectedCategory}
            </p>
            <p className="mt-2 text-sm text-[var(--wb-text-secondary)]">
              Administrators can upload real client projects for {selectedCategory} via the Admin Dashboard, or request a bespoke concept build.
            </p>
            <Link
              href={`/start-project?category=${encodeURIComponent(selectedCategory)}`}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Start a {selectedCategory} Project
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div
            ref={trackRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            className="mt-12 flex gap-6 overflow-x-auto pb-8 pt-4 cursor-grab active:cursor-grabbing snap-x snap-mandatory select-none"
            style={{ perspective: "1200px" }}
          >
            {filtered.map((item, idx) => {
              const dist = idx - safeIndex;
              const scale = idx === safeIndex ? 1 : 0.94;
              const rotateY = Math.max(-14, Math.min(14, dist * -6));
              return (
                <article
                  key={item.id}
                  onClick={() => setActiveIndex(idx)}
                  style={{
                    transform: `scale(${scale}) rotateY(${rotateY}deg)`,
                  }}
                  className={`snap-center shrink-0 w-[310px] sm:w-[390px] rounded-3xl wb-card p-6 transition-all duration-300 ${
                    idx === safeIndex
                      ? "border-[#00D9FF]/50 shadow-[0_0_45px_rgba(37,99,255,0.22)]"
                      : "opacity-85 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#00D9FF]">
                      {item.industry}
                    </span>
                    <span className="rounded-full border border-[var(--wb-border)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--wb-text-secondary)]">
                      {item.isConceptDemo ? "Concept Demonstration" : "Client Case Study"}
                    </span>
                  </div>

                  {/* Stylized 3D Viewport Preview Card */}
                  <div
                    className="mt-4 relative h-48 overflow-hidden rounded-2xl border border-white/10 p-4 flex flex-col justify-between"
                    style={{
                      background: `radial-gradient(circle at 80% 20%, ${item.accentColor}40, #050507 72%)`,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#00D9FF] shadow-[0_0_12px_#00D9FF]" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewItem(item);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md hover:bg-[#2563FF] transition"
                      >
                        <Maximize2 className="h-3 w-3" />
                        3D Preview
                      </button>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-white/60">
                        {item.techStack.slice(0, 3).join(" • ")}
                      </p>
                      <h3 className="font-heading mt-1 text-lg font-bold text-white line-clamp-2">
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[var(--wb-text-secondary)] line-clamp-3">
                    {item.shortDescription}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--wb-border)] pt-4">
                    <Link
                      href={`/portfolio/${item.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00D9FF] hover:underline"
                    >
                      Inspect Case Study
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    {item.liveWebsiteUrl && (
                      <a
                        href={item.liveWebsiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[var(--wb-text-secondary)] hover:text-[var(--wb-text-primary)]"
                      >
                        Live Site ↗
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive 3D Device Preview Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`3D Device Preview for ${previewItem.title}`}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4 sm:p-8 backdrop-blur-xl"
        >
          <div className="w-full max-w-5xl rounded-3xl border border-white/15 bg-[#080F20] p-6 text-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#00D9FF]">
                  {previewItem.isConceptDemo ? "Concept Demonstration" : "Client Project"} • {previewItem.industry}
                </span>
                <h3 className="font-heading text-xl font-bold">{previewItem.title}</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDeviceMode("laptop")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
                    deviceMode === "laptop" ? "bg-[#2563FF] text-white" : "bg-white/10 text-[#C0C7D1]"
                  }`}
                >
                  <Laptop className="h-3.5 w-3.5" /> Laptop
                </button>
                <button
                  type="button"
                  onClick={() => setDeviceMode("tablet")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
                    deviceMode === "tablet" ? "bg-[#2563FF] text-white" : "bg-white/10 text-[#C0C7D1]"
                  }`}
                >
                  <Tablet className="h-3.5 w-3.5" /> Tablet
                </button>
                <button
                  type="button"
                  onClick={() => setDeviceMode("mobile")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
                    deviceMode === "mobile" ? "bg-[#2563FF] text-white" : "bg-white/10 text-[#C0C7D1]"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" /> Mobile
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close 3D Preview"
                  className="ml-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 h-[380px] sm:h-[460px] w-full rounded-2xl bg-[#050507] overflow-hidden">
              <DevicePreview3D
                title={previewItem.title}
                subtitle={previewItem.servicesProvided.join(" • ")}
                accentColor={previewItem.accentColor}
                deviceMode={deviceMode}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#9299A8]">
              <span>Drag to rotate 3D device • Interactive WebGL preview</span>
              <Link
                href={`/portfolio/${previewItem.slug}`}
                onClick={() => setPreviewItem(null)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2563FF] px-4 py-2 font-semibold text-white"
              >
                Open Full Case Study
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
