"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { ShowroomEnvironment } from "./ShowroomEnvironment";
import { CatalogueBook } from "./CatalogueBook";
import { FurnitureModelRenderer } from "./FurnitureModels";
import { useShowcaseStore } from "@/store/useShowcaseStore";
import type { CatalogueModelKey, ProductItem } from "@/types/domain";

const CHAPTER_MODEL_KEYS: CatalogueModelKey[] = [
  "accent-chair",
  "living-room",
  "walnut-sideboard",
  "olive-sectional",
  "lounge-chair",
];

function computeStageMetrics(progress: number) {
  // Book open progress: opens between 0.04..0.13, stays open until 0.90, closes 0.90..0.98
  let bookOpen = 0;
  if (progress <= 0.04) bookOpen = 0;
  else if (progress < 0.13) bookOpen = (progress - 0.04) / 0.09;
  else if (progress <= 0.9) bookOpen = 1;
  else if (progress < 0.98) bookOpen = 1 - (progress - 0.9) / 0.08;
  else bookOpen = 0;

  // 5 chapters occupy [0.11 .. 0.89], each span = 0.156
  const spanStart = 0.11;
  const spanLen = 0.156;
  const chapterIndexFloat = (progress - spanStart) / spanLen; // 0..5

  let activeIdx = -1;
  let emerge = 0;
  let pageTurnValue = 0;

  if (progress >= spanStart && progress <= 0.89) {
    activeIdx = Math.min(4, Math.max(0, Math.floor(chapterIndexFloat)));
    const localT = THREE.MathUtils.clamp(chapterIndexFloat - activeIdx, 0, 1);

    // 8-stage emergence envelope inside each chapter:
    // 0.00..0.16 flat page settle / turn in
    // 0.16..0.38 rise & expand into miniature
    // 0.38..0.72 full miniature display
    // 0.72..0.88 return to page
    // 0.88..1.00 turn page to next chapter
    if (localT < 0.12) {
      emerge = 0.04;
    } else if (localT < 0.36) {
      emerge = THREE.MathUtils.smoothstep((localT - 0.12) / 0.24, 0, 1);
    } else if (localT <= 0.72) {
      emerge = 1;
    } else if (localT < 0.88) {
      emerge = 1 - THREE.MathUtils.smoothstep((localT - 0.72) / 0.16, 0, 1);
    } else {
      emerge = 0;
    }

    // Page turning happens cleanly during the tail [0.85..1.0] of each chapter
    const turnInChapter =
      localT > 0.85 ? THREE.MathUtils.smoothstep((localT - 0.85) / 0.15, 0, 1) : 0;
    pageTurnValue = activeIdx + turnInChapter;
  } else if (progress > 0.89) {
    pageTurnValue = 5;
  }

  return {
    bookOpen: THREE.MathUtils.clamp(bookOpen, 0, 1),
    activeIdx,
    emerge,
    pageTurnValue,
  };
}

function CameraRig({
  scrollProgress,
  inspectMode,
  zoomOffset,
}: {
  scrollProgress: number;
  inspectMode: boolean;
  zoomOffset: number;
}) {
  const { camera, pointer } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useMemo(() => new THREE.Vector3(0.35, 0.12, 0), []);

  useFrame((_, delta) => {
    if (inspectMode) return;

    const p = scrollProgress;
    // Hero (closed book): elevated diagonal view
    let baseX = 2.05;
    let baseY = 2.15;
    let baseZ = 3.1;
    let lookX = 0.55;
    let lookY = 0.12;
    let lookZ = 0.05;

    if (p > 0.06 && p < 0.89) {
      // Dolly into architectural studio angle facing the right page & rising 3D model
      const dolly = THREE.MathUtils.smoothstep((p - 0.06) / 0.1, 0, 1);
      // Subtle per-chapter camera breathing & perspective shift
      const chapterWave = Math.sin(p * Math.PI * 10) * 0.14;
      baseX = THREE.MathUtils.lerp(2.05, 1.48 + chapterWave, dolly);
      baseY = THREE.MathUtils.lerp(2.15, 1.62 - Math.abs(chapterWave) * 0.2, dolly);
      baseZ = THREE.MathUtils.lerp(3.1, 2.32, dolly);
      lookX = THREE.MathUtils.lerp(0.55, 0.58, dolly);
      lookY = THREE.MathUtils.lerp(0.12, 0.28, dolly);
      lookZ = THREE.MathUtils.lerp(0.05, 0.0, dolly);
    } else if (p >= 0.89) {
      // Closing sequence: slow dolly back to sunlit closed cover
      const pullBack = THREE.MathUtils.smoothstep((p - 0.89) / 0.09, 0, 1);
      baseX = THREE.MathUtils.lerp(1.48, 2.15, pullBack);
      baseY = THREE.MathUtils.lerp(1.62, 2.25, pullBack);
      baseZ = THREE.MathUtils.lerp(2.32, 3.25, pullBack);
      lookX = THREE.MathUtils.lerp(0.58, 0.55, pullBack);
      lookY = THREE.MathUtils.lerp(0.28, 0.12, pullBack);
    }

    // Apply gentle mouse-controlled parallax + manual zoom
    const zoomFactor = 1 - zoomOffset * 0.35;
    targetPos.set(
      (baseX + pointer.x * 0.12) * zoomFactor,
      (baseY + pointer.y * 0.08) * zoomFactor,
      baseZ * zoomFactor
    );
    targetLook.set(lookX, lookY, lookZ);

    const damp = Math.min(1, delta * 4.5);
    camera.position.lerp(targetPos, damp);
    currentLook.lerp(targetLook, damp);
    camera.lookAt(currentLook);
  });

  return null;
}

function CatalogueWorld({ products }: { products: ProductItem[] }) {
  const scrollProgress = useShowcaseStore((s) => s.scrollProgress);
  const inspectMode = useShowcaseStore((s) => s.inspectMode);
  const zoomOffset = useShowcaseStore((s) => s.zoomOffset);
  const rotationOffset = useShowcaseStore((s) => s.rotationOffset);
  const upholsteryColorByProduct = useShowcaseStore((s) => s.upholsteryColorByProduct);
  const materialSlugByProduct = useShowcaseStore((s) => s.materialSlugByProduct);
  const sideboardDoorsOpen = useShowcaseStore((s) => s.sideboardDoorsOpen);
  const showDimensions = useShowcaseStore((s) => s.showDimensions);
  const setAssetsReady = useShowcaseStore((s) => s.setAssetsReady);
  const setLoadingProgress = useShowcaseStore((s) => s.setLoadingProgress);

  useEffect(() => {
    setLoadingProgress(100);
    setAssetsReady(true);
  }, [setAssetsReady, setLoadingProgress]);

  const { bookOpen, activeIdx, emerge, pageTurnValue } = computeStageMetrics(scrollProgress);

  const activeKey: CatalogueModelKey =
    activeIdx >= 0 ? CHAPTER_MODEL_KEYS[activeIdx] : "accent-chair";

  const activeProduct = products.find((p) => p.modelKey === activeKey);
  const activeColor = upholsteryColorByProduct[activeKey] || "#DDD2C1";
  const activeMat = materialSlugByProduct[activeKey] || "tweed-ivory";

  return (
    <>
      <color attach="background" args={["#E8DFD1"]} />
      <fog attach="fog" args={["#E8DFD1", 6.5, 16]} />

      <ShowroomEnvironment />

      <group position={[0, 0.01, 0]}>
        <CatalogueBook bookOpenProgress={bookOpen} pageTurnValue={pageTurnValue} />

        {/* Rising 3D Furniture Model anchored onto the Right Catalogue Page */}
        {activeIdx >= 0 && (
          <group position={[0.68, 0.11, 0]}>
            <FurnitureModelRenderer
              modelKey={activeKey}
              primaryColor={activeColor}
              materialSlug={activeMat}
              emergeProgress={emerge}
              doorsOpen={sideboardDoorsOpen}
              showDimensions={showDimensions}
              dimensionsCm={activeProduct?.dimensionsCm}
              rotationOffset={rotationOffset}
              autoShowcaseSpin={!inspectMode}
            />
          </group>
        )}
      </group>

      <CameraRig
        scrollProgress={scrollProgress}
        inspectMode={inspectMode}
        zoomOffset={zoomOffset}
      />

      {inspectMode && (
        <OrbitControls
          target={[0.68, 0.28, 0]}
          enablePan={false}
          minDistance={1.15}
          maxDistance={3.6}
          minPolarAngle={0.35}
          maxPolarAngle={Math.PI / 2 - 0.08}
          enableDamping
          dampingFactor={0.07}
        />
      )}
    </>
  );
}

export function CatalogueScene3D({
  products,
  isMobile = false,
}: {
  products: ProductItem[];
  isMobile?: boolean;
}) {
  const setWebglSupported = useShowcaseStore((s) => s.setWebglSupported);
  const lightweightMode = useShowcaseStore((s) => s.lightweightMode);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
  }, [setWebglSupported]);

  if (lightweightMode) return null;

  return (
    <div ref={containerRef} className="w-full h-full">
      <Canvas
        shadows
        dpr={isMobile ? [1, 1.35] : [1, 2]}
        camera={{ position: [2.05, 2.15, 3.1], fov: isMobile ? 44 : 36, near: 0.1, far: 30 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <Suspense fallback={null}>
          <CatalogueWorld products={products} />
          {!isMobile && (
            <EffectComposer multisampling={0}>
              <Bloom
                luminanceThreshold={1.08}
                mipmapBlur
                intensity={0.18}
              />
              <Vignette eskil={false} offset={0.18} darkness={0.28} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
