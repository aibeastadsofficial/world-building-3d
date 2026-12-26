"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Heart,
  Maximize2,
  Minimize2,
  MessageSquareQuote,
  Move3d,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
  ArrowDown,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { CinematicLoader } from "@/components/loading/CinematicLoader";
import { useShowcaseStore } from "@/store/useShowcaseStore";
import { buildWhatsAppHref } from "@/lib/notifications";
import type { CatalogueModelKey, ProductItem, SiteSettings } from "@/types/domain";

const CatalogueScene3D = dynamic(
  () => import("@/components/three/CatalogueScene3D").then((m) => m.CatalogueScene3D),
  { ssr: false }
);

const CHAPTER_KEYS: CatalogueModelKey[] = [
  "accent-chair",
  "living-room",
  "walnut-sideboard",
  "olive-sectional",
  "lounge-chair",
];

const CHAPTER_SCROLL_TARGETS = [0.02, 0.19, 0.35, 0.51, 0.67, 0.82, 0.96];

interface ImmersiveCatalogueExperienceProps {
  products: ProductItem[];
  settings: SiteSettings;
}

export function ImmersiveCatalogueExperience({
  products,
  settings,
}: ImmersiveCatalogueExperienceProps) {
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const stickyViewportRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const touchStartX = useRef<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const activeChapterIndex = useShowcaseStore((s) => s.activeChapterIndex);
  const scrollProgress = useShowcaseStore((s) => s.scrollProgress);
  const setScrollProgress = useShowcaseStore((s) => s.setScrollProgress);
  const inspectMode = useShowcaseStore((s) => s.inspectMode);
  const setInspectMode = useShowcaseStore((s) => s.setInspectMode);
  const adjustZoom = useShowcaseStore((s) => s.adjustZoom);
  const adjustRotation = useShowcaseStore((s) => s.adjustRotation);
  const triggerCameraReset = useShowcaseStore((s) => s.triggerCameraReset);
  const upholsteryColorByProduct = useShowcaseStore((s) => s.upholsteryColorByProduct);
  const setProductVariant = useShowcaseStore((s) => s.setProductVariant);
  const sideboardDoorsOpen = useShowcaseStore((s) => s.sideboardDoorsOpen);
  const toggleSideboardDoors = useShowcaseStore((s) => s.toggleSideboardDoors);
  const showDimensions = useShowcaseStore((s) => s.showDimensions);
  const toggleDimensions = useShowcaseStore((s) => s.toggleDimensions);
  const showSpecsDrawer = useShowcaseStore((s) => s.showSpecsDrawer);
  const setShowSpecsDrawer = useShowcaseStore((s) => s.setShowSpecsDrawer);
  const fullscreen3D = useShowcaseStore((s) => s.fullscreen3D);
  const setFullscreen3D = useShowcaseStore((s) => s.setFullscreen3D);
  const openQuotationModal = useShowcaseStore((s) => s.openQuotationModal);
  const favouriteIds = useShowcaseStore((s) => s.favouriteIds);
  const setFavouriteIds = useShowcaseStore((s) => s.setFavouriteIds);
  const webglSupported = useShowcaseStore((s) => s.webglSupported);
  const lightweightMode = useShowcaseStore((s) => s.lightweightMode);
  const setLightweightMode = useShowcaseStore((s) => s.setLightweightMode);
  const dismissIntro = useShowcaseStore((s) => s.dismissIntro);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // If WebGL unsupported or lightweight mode enabled, dismiss loader immediately
  useEffect(() => {
    if (!webglSupported || lightweightMode) {
      dismissIntro();
    }
  }, [webglSupported, lightweightMode, dismissIntro]);

  // Lenis + GSAP ScrollTrigger coordination
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: stageContainerRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    return () => {
      trigger.kill();
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [setScrollProgress]);

  const scrollToStage = (chapterIdx: number) => {
    const container = stageContainerRef.current;
    if (!container) return;
    const clampedIdx = Math.max(0, Math.min(6, chapterIdx));
    const targetPct = CHAPTER_SCROLL_TARGETS[clampedIdx];
    const maxScroll = container.offsetHeight - window.innerHeight;
    const targetY = container.offsetTop + maxScroll * targetPct;

    setInspectMode(false);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.1 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  // Keyboard navigation (Left / Right arrows when viewing catalogue)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        scrollToStage(Math.min(6, activeChapterIndex + 1));
      } else if (e.key === "ArrowLeft") {
        scrollToStage(Math.max(0, activeChapterIndex - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const activeModelKey =
    activeChapterIndex >= 1 && activeChapterIndex <= 5
      ? CHAPTER_KEYS[activeChapterIndex - 1]
      : null;

  const activeProduct = activeModelKey
    ? products.find((p) => p.modelKey === activeModelKey) ?? null
    : null;

  const isFav = activeProduct ? favouriteIds.includes(activeProduct.id) : false;

  const toggleFavourite = async () => {
    if (!activeProduct) return;
    try {
      const res = await fetch("/api/favourites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: activeProduct.id }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.ids)) {
        setFavouriteIds(data.ids);
      }
    } catch {}
  };

  const toggleFullscreen = async () => {
    if (!stickyViewportRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stickyViewportRef.current.requestFullscreen();
        setFullscreen3D(true);
      } else {
        await document.exitFullscreen();
        setFullscreen3D(false);
      }
    } catch {
      setFullscreen3D(!fullscreen3D);
    }
  };

  const whatsappHref =
    activeProduct && settings.whatsappNumber
      ? buildWhatsAppHref(
          settings.whatsappNumber,
          `Hello Absolute Interiors, I am enquiring about ${activeProduct.name} from your 3D Catalogue.`
        )
      : null;

  const fallbackActiveProduct =
    activeProduct ||
    products.find((p) => p.modelKey === "accent-chair") ||
    products[0];

  return (
    <>
      <CinematicLoader />

      <section
        id="catalogue-showcase"
        ref={stageContainerRef}
        className="relative h-[680vh] bg-[#E8DFD1]"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(dx) > 65) {
            if (dx < 0) scrollToStage(Math.min(6, activeChapterIndex + 1));
            else scrollToStage(Math.max(0, activeChapterIndex - 1));
          }
          touchStartX.current = null;
        }}
      >
        <div
          ref={stickyViewportRef}
          className="sticky top-0 h-screen w-full overflow-hidden"
        >
          {/* 3D WebGL Canvas or Graceful Editorial Fallback */}
          {webglSupported && !lightweightMode ? (
            <CatalogueScene3D products={products} isMobile={isMobile} />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#F7F1E7] via-[#F2EBDD] to-[#E8DFD1] flex items-center justify-center p-6 sm:p-16">
              {fallbackActiveProduct && (
                <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#F7F1E7]/90 p-6 sm:p-10 rounded-2xl border border-[#A79A88]/40 shadow-xl">
                  <img
                    src={fallbackActiveProduct.heroImageUrl}
                    alt={fallbackActiveProduct.name}
                    className="w-full h-64 sm:h-80 object-contain rounded-xl bg-[#F2EBDD] p-4"
                  />
                  <div>
                    <p className="editorial-kicker">Editorial Plate Mode</p>
                    <h2 className="mt-2 font-editorial text-3xl text-[#30241C]">
                      {fallbackActiveProduct.name}
                    </h2>
                    <p className="mt-3 text-sm text-[#777067]">
                      {fallbackActiveProduct.description}
                    </p>
                    {webglSupported && (
                      <button
                        type="button"
                        onClick={() => setLightweightMode(false)}
                        className="mt-5 px-4 py-2 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.14em] uppercase"
                      >
                        Enable Interactive 3D
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* HERO OVERLAY (Stage 0 — Closed Book) */}
          <AnimatePresence>
            {activeChapterIndex === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45 }}
                className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 sm:px-10 lg:px-16 pt-28 pb-10"
              >
                <div className="max-w-xl pointer-events-auto">
                  <p className="editorial-kicker">WB · Architectural Showroom</p>
                  <h1 className="mt-3 font-editorial text-4xl sm:text-6xl lg:text-7xl font-light text-[#30241C] leading-[1.03] tracking-tight">
                    {settings.heroHeadline}
                  </h1>
                  <p className="mt-4 text-sm sm:text-base text-[#222222]/85 max-w-md leading-relaxed">
                    {settings.heroSubheadline}
                  </p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToStage(1)}
                      className="px-6 py-3 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.18em] uppercase hover:bg-[#795238] transition"
                    >
                      Explore Our Collection
                    </button>
                    <Link
                      href="/contact#booking"
                      className="px-6 py-3 rounded-full bg-[#F7F1E7]/85 backdrop-blur-sm border border-[#795238]/40 text-[#30241C] text-xs tracking-[0.18em] uppercase hover:bg-[#F7F1E7] transition"
                    >
                      Book a Consultation
                    </Link>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#30241C]/80">
                  <button
                    type="button"
                    onClick={() => scrollToStage(1)}
                    className="pointer-events-auto inline-flex items-center gap-2 tracking-[0.2em] uppercase"
                  >
                    <span className="w-7 h-7 rounded-full border border-[#30241C]/35 flex items-center justify-center animate-bounce">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </span>
                    Scroll to Open Catalogue
                  </button>
                  <span className="hidden sm:inline tracking-[0.18em] uppercase text-[#777067]">
                    Interactive 3D Edition
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ACTIVE PRODUCT CHAPTER HUD & CONTROLS (Chapters 1..5) */}
          <AnimatePresence mode="wait">
            {activeProduct && (
              <motion.div
                key={activeProduct.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-8 lg:px-12 flex flex-col lg:flex-row lg:items-end justify-between gap-4"
              >
                {/* Editorial Product Info & Live Swatches */}
                <div className="pointer-events-auto max-w-md bg-[#F7F1E7]/90 backdrop-blur-md border border-[#A79A88]/40 rounded-2xl p-5 shadow-xl">
                  <div className="flex items-center justify-between gap-3">
                    <span className="editorial-kicker">
                      Chapter 0{activeChapterIndex} · {activeProduct.categoryName}
                    </span>
                    <button
                      type="button"
                      onClick={toggleFavourite}
                      aria-label={isFav ? "Remove from Favourites" : "Add to Favourites"}
                      className={`p-1.5 rounded-full border transition ${
                        isFav
                          ? "bg-[#795238] border-[#795238] text-[#F7F1E7]"
                          : "border-[#A79A88]/40 text-[#30241C] hover:bg-[#E8DFD1]"
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl text-[#30241C]">
                    {activeProduct.name}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#777067] line-clamp-2">
                    {activeProduct.upholsterySummary} {activeProduct.frameSummary}
                  </p>

                  {/* Live Material & Colour Swatches */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    {activeProduct.variants.map((v) => {
                      const selected =
                        (upholsteryColorByProduct[activeProduct.modelKey] || "").toLowerCase() ===
                        v.colorHex.toLowerCase();
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            setProductVariant(
                              activeProduct.modelKey,
                              v.colorHex,
                              v.materialSlug
                            )
                          }
                          title={`${v.name}`}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] transition ${
                            selected
                              ? "border-[#164B9B] bg-[#F2EBDD] text-[#30241C] font-medium"
                              : "border-[#A79A88]/40 bg-transparent text-[#777067] hover:border-[#795238]"
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-[#30241C]/20"
                            style={{ backgroundColor: v.colorHex }}
                          />
                          <span className="hidden sm:inline">{v.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openQuotationModal(activeProduct)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#30241C] text-[#F7F1E7] text-[11px] tracking-[0.14em] uppercase hover:bg-[#795238] transition"
                    >
                      <MessageSquareQuote className="w-3.5 h-3.5" />
                      Request Quotation
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSpecsDrawer(!showSpecsDrawer)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#A79A88]/50 text-[#30241C] text-[11px] tracking-[0.12em] uppercase hover:bg-[#E8DFD1]"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Specs
                    </button>
                    {whatsappHref && (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-3.5 py-2 rounded-full border border-[#62634B]/50 text-[#62634B] text-[11px] tracking-[0.12em] uppercase hover:bg-[#62634B] hover:text-[#F7F1E7] transition"
                      >
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                {/* Right-Side 3D Camera & Model Controls */}
                <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#F7F1E7]/90 backdrop-blur-md border border-[#A79A88]/40 rounded-full px-3 py-2 shadow-lg self-start lg:self-end">
                  <button
                    type="button"
                    onClick={() => setInspectMode(!inspectMode)}
                    title="Toggle 360° Free Orbit"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] tracking-[0.1em] uppercase transition ${
                      inspectMode
                        ? "bg-[#164B9B] text-white"
                        : "text-[#30241C] hover:bg-[#E8DFD1]"
                    }`}
                  >
                    <Move3d className="w-3.5 h-3.5" />
                    {inspectMode ? "360° Active" : "Rotate 360°"}
                  </button>

                  <button
                    type="button"
                    onClick={() => adjustRotation(Math.PI / 4)}
                    title="Rotate Model 45°"
                    className="px-2.5 py-1.5 rounded-full text-[11px] text-[#30241C] hover:bg-[#E8DFD1]"
                  >
                    +45°
                  </button>

                  {activeProduct.supportsDoorInteraction && (
                    <button
                      type="button"
                      onClick={toggleSideboardDoors}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] uppercase tracking-wider transition ${
                        sideboardDoorsOpen
                          ? "bg-[#795238] text-[#F7F1E7]"
                          : "text-[#30241C] hover:bg-[#E8DFD1]"
                      }`}
                    >
                      <DoorOpen className="w-3.5 h-3.5" />
                      {sideboardDoorsOpen ? "Close Doors" : "Open Doors"}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={toggleDimensions}
                    title="View Dimensions"
                    className={`p-1.5 rounded-full transition ${
                      showDimensions ? "bg-[#30241C] text-[#F7F1E7]" : "text-[#30241C] hover:bg-[#E8DFD1]"
                    }`}
                  >
                    <Ruler className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustZoom(0.18)}
                    title="Zoom In"
                    className="p-1.5 rounded-full text-[#30241C] hover:bg-[#E8DFD1]"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustZoom(-0.18)}
                    title="Zoom Out"
                    className="p-1.5 rounded-full text-[#30241C] hover:bg-[#E8DFD1]"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={triggerCameraReset}
                    title="Reset View"
                    className="p-1.5 rounded-full text-[#30241C] hover:bg-[#E8DFD1]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    title="Fullscreen Preview"
                    className="p-1.5 rounded-full text-[#30241C] hover:bg-[#E8DFD1]"
                  >
                    {fullscreen3D ? (
                      <Minimize2 className="w-3.5 h-3.5" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CLOSING SEQUENCE OVERLAY (Stage 6 — Book Closes) */}
          <AnimatePresence>
            {activeChapterIndex === 6 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="pointer-events-none absolute inset-0 flex flex-col justify-end items-center text-center px-6 pb-16 sm:pb-20"
              >
                <div className="pointer-events-auto max-w-2xl bg-[#F7F1E7]/90 backdrop-blur-md border border-[#A79A88]/40 rounded-2xl p-6 sm:p-9 shadow-2xl">
                  <p className="editorial-kicker">WB · Absolute Interiors</p>
                  <h2 className="mt-2 font-editorial text-3xl sm:text-5xl text-[#30241C]">
                    Your Dream Space Begins Here
                  </h2>
                  <p className="mt-3 text-sm text-[#777067]">
                    Explore curated furniture pieces, tactile material libraries, or schedule a private consultation with our interior architects.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a
                      href="#services-showcase"
                      className="px-5 py-2.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.16em] uppercase hover:bg-[#795238] transition"
                    >
                      Start Your Interior Journey
                    </a>
                    <Link
                      href="/contact#booking"
                      className="px-5 py-2.5 rounded-full border border-[#795238]/50 text-[#30241C] text-xs tracking-[0.16em] uppercase hover:bg-[#E8DFD1] transition"
                    >
                      Book a Consultation
                    </Link>
                    <Link
                      href="/projects"
                      className="px-5 py-2.5 rounded-full border border-[#A79A88]/50 text-[#30241C] text-xs tracking-[0.16em] uppercase hover:bg-[#E8DFD1] transition"
                    >
                      Explore Our Projects
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CHAPTER NAVIGATION PILLS + PREV/NEXT */}
          <div className="pointer-events-auto absolute top-24 right-4 sm:right-8 z-20 flex items-center gap-1.5 bg-[#F7F1E7]/85 backdrop-blur-md border border-[#A79A88]/40 rounded-full px-2 py-1.5 shadow">
            <button
              type="button"
              onClick={() => scrollToStage(Math.max(0, activeChapterIndex - 1))}
              disabled={activeChapterIndex === 0}
              aria-label="Previous Catalogue Page"
              className="p-1.5 rounded-full text-[#30241C] hover:bg-[#E8DFD1] disabled:opacity-35"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {["Cover", "I", "II", "III", "IV", "V", "Close"].map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => scrollToStage(idx)}
                className={`px-2.5 py-1 rounded-full text-[10px] tracking-[0.14em] uppercase transition ${
                  activeChapterIndex === idx
                    ? "bg-[#30241C] text-[#F7F1E7]"
                    : "text-[#777067] hover:text-[#30241C]"
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollToStage(Math.min(6, activeChapterIndex + 1))}
              disabled={activeChapterIndex === 6}
              aria-label="Next Catalogue Page"
              className="p-1.5 rounded-full text-[#30241C] hover:bg-[#E8DFD1] disabled:opacity-35"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Scroll Progress Hairline */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-transparent z-30">
            <div
              className="h-full bg-[#795238] transition-[width] duration-75"
              style={{ width: `${Math.round(scrollProgress * 100)}%` }}
            />
          </div>

          {/* PRODUCT SPECIFICATIONS SLIDE-OVER DRAWER */}
          <AnimatePresence>
            {showSpecsDrawer && activeProduct && (
              <motion.aside
                initial={{ opacity: 0, x: 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 32 }}
                className="pointer-events-auto absolute top-24 right-4 sm:right-8 bottom-24 w-[min(360px,calc(100vw-2rem))] bg-[#F7F1E7]/95 backdrop-blur-md border border-[#A79A88]/45 rounded-2xl p-6 shadow-2xl overflow-y-auto z-30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="editorial-kicker">Printed Specifications</p>
                    <h3 className="mt-1 font-editorial text-2xl text-[#30241C]">
                      {activeProduct.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSpecsDrawer(false)}
                    aria-label="Close Specifications"
                    className="p-1.5 rounded-full border border-[#A79A88]/40 hover:bg-[#E8DFD1]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#777067]">
                  {activeProduct.description}
                </p>

                <dl className="mt-5 space-y-2.5 text-xs border-t border-[#A79A88]/30 pt-4">
                  <div className="flex justify-between gap-3">
                    <dt className="uppercase tracking-wider text-[#777067]">Dimensions</dt>
                    <dd className="text-[#30241C] font-medium">
                      {activeProduct.dimensionsCm.width} × {activeProduct.dimensionsCm.depth} ×{" "}
                      {activeProduct.dimensionsCm.height} cm
                    </dd>
                  </div>
                  {Object.entries(activeProduct.specifications).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3">
                      <dt className="uppercase tracking-wider text-[#777067]">{k}</dt>
                      <dd className="text-[#222222] text-right">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 border-t border-[#A79A88]/30 pt-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#777067]">
                    Customization Options
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#222222]">
                    {activeProduct.customizationOptions.map((opt) => (
                      <li key={opt}>• {opt}</li>
                    ))}
                  </ul>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
