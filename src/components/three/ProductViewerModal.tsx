"use client";

import React, { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { X, RotateCcw, DoorOpen, Ruler, MessageSquareQuote } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { FurnitureModelRenderer } from "./FurnitureModels";
import { useShowcaseStore } from "@/store/useShowcaseStore";

export function ProductViewerModal() {
  const product = useShowcaseStore((s) => s.viewerModalProduct);
  const openViewerModal = useShowcaseStore((s) => s.openViewerModal);
  const openQuotationModal = useShowcaseStore((s) => s.openQuotationModal);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [showDimensions, setShowDimensions] = useState(true);
  const [rotNonce, setRotNonce] = useState(0);

  if (!product) return null;

  const activeVariant =
    product.variants[selectedVariantIdx] ?? product.variants[0];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-[#30241C]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="bg-[#F7F1E7] text-[#222222] rounded-2xl border border-[#A79A88]/40 shadow-2xl max-w-5xl w-full overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          {/* 3D Canvas Stage */}
          <div className="lg:col-span-7 relative h-[360px] sm:h-[460px] lg:h-[560px] bg-gradient-to-b from-[#F2EBDD] to-[#E8DFD1]">
            <Canvas
              key={rotNonce}
              shadows
              dpr={[1, 2]}
              camera={{ position: [1.55, 1.15, 1.75], fov: 36 }}
              gl={{
                antialias: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.05,
              }}
            >
              <color attach="background" args={["#EDE4D4"]} />
              <ambientLight intensity={0.65} color="#FFF8EE" />
              <directionalLight position={[-3, 5, 3]} intensity={2.1} color="#FFF2DC" castShadow />
              <directionalLight position={[4, 2, -2]} intensity={0.7} color="#E8DFD1" />
              <Suspense fallback={null}>
                <group position={[0, -0.22, 0]}>
                  <FurnitureModelRenderer
                    modelKey={product.modelKey}
                    primaryColor={activeVariant?.colorHex || "#795238"}
                    materialSlug={activeVariant?.materialSlug || "natural-walnut"}
                    emergeProgress={1}
                    doorsOpen={doorsOpen}
                    showDimensions={showDimensions}
                    dimensionsCm={product.dimensionsCm}
                  />
                  <ContactShadows position={[0, 0, 0]} opacity={0.38} scale={3.5} blur={2} color="#30241C" />
                </group>
                <OrbitControls
                  target={[0, 0.12, 0]}
                  enablePan={false}
                  minDistance={1.0}
                  maxDistance={3.4}
                  maxPolarAngle={Math.PI / 2 - 0.04}
                />
              </Suspense>
            </Canvas>

            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-[#F7F1E7]/90 border border-[#A79A88]/40 text-[11px] tracking-[0.12em] uppercase text-[#30241C]">
                Drag to Rotate 360° · Scroll to Zoom
              </span>
              <div className="flex items-center gap-2 pointer-events-auto">
                {product.supportsDoorInteraction && (
                  <button
                    type="button"
                    onClick={() => setDoorsOpen((d) => !d)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs hover:bg-[#795238] transition"
                  >
                    <DoorOpen className="w-3.5 h-3.5" />
                    {doorsOpen ? "Close Doors" : "Open Doors"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowDimensions((d) => !d)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F1E7]/95 border border-[#A79A88]/50 text-[#30241C] text-xs"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Dimensions
                </button>
                <button
                  type="button"
                  onClick={() => setRotNonce((n) => n + 1)}
                  aria-label="Reset 3D View"
                  className="p-2 rounded-full bg-[#F7F1E7]/95 border border-[#A79A88]/50 text-[#30241C]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Details Sidebar */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between max-h-[560px] overflow-y-auto">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="editorial-kicker">{product.categoryName}</p>
                  <h2 className="mt-1 font-editorial text-3xl text-[#30241C]">
                    {product.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => openViewerModal(null)}
                  aria-label="Close 3D Viewer"
                  className="p-2 rounded-full border border-[#A79A88]/40 text-[#30241C] hover:bg-[#E8DFD1]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#777067]">
                {product.description}
              </p>

              {/* Swatch Selector */}
              <div className="mt-6">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#777067]">
                  Finish &amp; Upholstery: <strong className="text-[#30241C]">{activeVariant?.name}</strong>
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      title={v.name}
                      className={`w-9 h-9 rounded-full border-2 transition ${
                        idx === selectedVariantIdx
                          ? "border-[#164B9B] scale-110 shadow-md"
                          : "border-[#A79A88]/50"
                      }`}
                      style={{ backgroundColor: v.colorHex }}
                    />
                  ))}
                </div>
              </div>

              {/* Dimensions & Specs */}
              <div className="mt-6 pt-5 border-t border-[#A79A88]/30 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#777067] uppercase tracking-wider">Dimensions</span>
                  <span className="text-[#222222] font-medium">
                    {product.dimensionsCm.width} × {product.dimensionsCm.depth} × {product.dimensionsCm.height} cm
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#777067] uppercase tracking-wider">Upholstery</span>
                  <span className="text-[#222222] text-right">{product.upholsterySummary}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#777067] uppercase tracking-wider">Structure</span>
                  <span className="text-[#222222] text-right">{product.frameSummary}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#A79A88]/30 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  const p = product;
                  openViewerModal(null);
                  openQuotationModal(p);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.15em] uppercase hover:bg-[#795238] transition"
              >
                <MessageSquareQuote className="w-4 h-4" />
                Request Quotation
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
