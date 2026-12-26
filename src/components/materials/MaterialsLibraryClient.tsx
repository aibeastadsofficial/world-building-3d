"use client";

import React, { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { FurnitureModelRenderer } from "@/components/three/FurnitureModels";
import type { CatalogueModelKey, MaterialItem } from "@/types/domain";

export function MaterialsLibraryClient({ materials }: { materials: MaterialItem[] }) {
  const [selected, setSelected] = useState<MaterialItem>(materials[0]);
  const [previewModel, setPreviewModel] = useState<CatalogueModelKey>("accent-chair");

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
      <div className="max-w-3xl">
        <p className="editorial-kicker">Materials &amp; Finishes Library</p>
        <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-light text-[#30241C]">
          Tactile Swatches &amp; Real-Time 3D Finish Preview
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#777067]">
          Inspect physical surface specifications across timber, natural stone, full-grain leather, upholstery weaves, cane webbing, and architectural metals.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Live 3D Material Previewer */}
        <div className="lg:col-span-6 bg-[#F7F1E7] rounded-3xl border border-[#A79A88]/40 overflow-hidden shadow-sm">
          <div className="h-[380px] sm:h-[440px] bg-gradient-to-b from-[#F2EBDD] to-[#E8DFD1]">
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: [1.5, 1.15, 1.75], fov: 36 }}
              gl={{ toneMapping: THREE.ACESFilmicToneMapping }}
            >
              <color attach="background" args={["#EDE4D4"]} />
              <ambientLight intensity={0.68} />
              <directionalLight position={[-3, 5, 3]} intensity={2.1} color="#FFF2DC" castShadow />
              <Suspense fallback={null}>
                <group position={[0, -0.22, 0]}>
                  <FurnitureModelRenderer
                    modelKey={previewModel}
                    primaryColor={selected.hexColor}
                    materialSlug={selected.slug}
                    emergeProgress={1}
                  />
                  <ContactShadows position={[0, 0, 0]} opacity={0.35} scale={3.2} blur={2} />
                </group>
                <OrbitControls enablePan={false} minDistance={1.1} maxDistance={3.2} />
              </Suspense>
            </Canvas>
          </div>

          <div className="p-6 border-t border-[#A79A88]/30 space-y-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["accent-chair", "Accent Chair"],
                  ["walnut-sideboard", "Walnut Sideboard"],
                  ["olive-sectional", "Modular Sectional"],
                  ["lounge-chair", "Lounge Chair"],
                ] as [CatalogueModelKey, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreviewModel(key)}
                  className={`px-3 py-1.5 rounded-full text-xs uppercase tracking-wider transition ${
                    previewModel === key
                      ? "bg-[#30241C] text-[#F7F1E7]"
                      : "bg-[#E8DFD1] text-[#30241C]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="pt-2 space-y-2">
              <p className="editorial-kicker">{selected.category}</p>
              <h2 className="font-editorial text-3xl text-[#30241C]">{selected.name}</h2>
              <p className="text-sm text-[#777067] leading-relaxed">{selected.description}</p>
              <div className="grid grid-cols-2 gap-4 pt-3 text-xs border-t border-[#A79A88]/25">
                <div>
                  <span className="text-[#777067] uppercase tracking-wider block">Origin</span>
                  <span className="text-[#30241C] font-medium">{selected.origin}</span>
                </div>
                <div>
                  <span className="text-[#777067] uppercase tracking-wider block">Care Notes</span>
                  <span className="text-[#30241C]">{selected.careNotes}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Swatch Grid */}
        <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {materials.map((mat) => {
            const active = mat.id === selected.id;
            return (
              <button
                key={mat.id}
                type="button"
                onClick={() => setSelected(mat)}
                className={`p-4 rounded-2xl border text-left transition ${
                  active
                    ? "bg-[#F7F1E7] border-[#164B9B] shadow-md"
                    : "bg-[#F7F1E7]/75 border-[#A79A88]/35 hover:border-[#795238]"
                }`}
              >
                <div
                  className="w-full h-24 rounded-xl border border-[#30241C]/20 shadow-inner"
                  style={{ backgroundColor: mat.hexColor }}
                />
                <p className="mt-3 text-[10px] tracking-[0.2em] uppercase text-[#777067]">
                  {mat.category}
                </p>
                <p className="font-editorial text-xl text-[#30241C]">{mat.name}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
