"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  getBookCoverTexture,
  getBookPageTexture,
  type PageSpreadSpec,
} from "./proceduralTextures";

export const CATALOGUE_SPREADS: PageSpreadSpec[] = [
  {
    pageNum: "1",
    chapter: "Chapter I",
    title: "Atelier Curved Accent Chair",
    category: "Accent Chairs · Woven Tweed & Walnut",
    dimensions: "78 W × 82 D × 76 H cm",
    materials: ["Heavyweight Ivory Tweed", "Steam-Bent Walnut Shell", "Espresso Timber Plinth"],
    swatches: ["#DDD2C1", "#A79A88", "#62634B", "#9E5B40"],
    notes: "Scroll to watch the printed silhouette rise into three dimensions.",
    sketchType: "chair",
  },
  {
    pageNum: "3",
    chapter: "Chapter II",
    title: "Solaris Luxury Living Room",
    category: "Architectural Salon Composition",
    dimensions: "420 W × 340 D × 175 H cm",
    materials: ["Belgian Linen Sectional", "Nested Walnut Coffee Tables", "Brushed Brass Luminaire"],
    swatches: ["#E8DFD1", "#9E5B40", "#795238", "#B89758"],
    notes: "Staggered emergence: sofa, walnut tables, cushions, lamp & flora.",
    sketchType: "living",
  },
  {
    pageNum: "5",
    chapter: "Chapter III",
    title: "Verona Walnut & Cane Sideboard",
    category: "Sideboards · American Walnut & Cane",
    dimensions: "195 W × 48 D × 78 H cm",
    materials: ["Natural American Walnut", "Octagonal Viennese Cane", "Brushed Satin Brass"],
    swatches: ["#795238", "#B7966F", "#30241C", "#C9B8A1"],
    notes: "Interactive joinery: toggle cabinet doors & drawers or swap wood tone.",
    sketchType: "sideboard",
  },
  {
    pageNum: "7",
    chapter: "Chapter IV",
    title: "Olivia Olive Leather Sectional",
    category: "Modular Sofas · Full-Grain Aniline",
    dimensions: "325 W × 170 D × 72 H cm",
    materials: ["Olive Moss Aniline Leather", "Cantilevered Walnut Table", "Feather-Core Cushions"],
    swatches: ["#62634B", "#3D2B22", "#8C583A", "#DDD2C1"],
    notes: "Supple vegetable-tanned leather with integrated walnut side deck.",
    sketchType: "sectional",
  },
  {
    pageNum: "9",
    chapter: "Chapter V",
    title: "Kanso Sculptural Lounge Chair",
    category: "Lounge Chairs · Handwoven Bouclé",
    dimensions: "86 W × 88 D × 74 H cm",
    materials: ["Handwoven Bouclé Linen", "Contoured Hardwood Shell", "Low-Profile Base"],
    swatches: ["#EFE7DA", "#C9B8A1", "#A79A88"],
    notes: "Quiet rounded form crafted for contemplative reading corners.",
    sketchType: "lounge",
  },
];

interface CurvedPageProps {
  width: number;
  height: number;
  turnProgress: number; // 0 = lying flat on right side, 1 = turned flat onto left side
  yRest: number;
  frontTexture: THREE.Texture;
  backTexture: THREE.Texture;
}

function CurvedPage({
  width,
  height,
  turnProgress,
  yRest,
  frontTexture,
  backTexture,
}: CurvedPageProps) {
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, 28, 12);
    // Shift pivot to spine (x = 0) and lay flat on XZ plane
    g.rotateX(-Math.PI / 2);
    g.translate(width / 2, 0, 0);
    return g;
  }, [width, height]);

  const basePositions = useMemo(() => {
    const pos = geom.attributes.position as THREE.BufferAttribute;
    return new Float32Array(pos.array);
  }, [geom]);

  const meshRef = useRef<THREE.Mesh>(null);
  const backMeshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const p = THREE.MathUtils.clamp(turnProgress, 0, 1);
    const baseAngle = p * Math.PI; // 0 (right) -> PI (left)
    const archFactor = Math.sin(p * Math.PI); // Peak curvature at mid-turn

    for (let i = 0; i < pos.count; i++) {
      const bx = basePositions[i * 3];
      const bz = basePositions[i * 3 + 2];
      const normX = bx / width; // 0 at spine, 1 at outer edge

      // Realistic spine lag + S-curve paper flex
      const lag = archFactor * 0.42 * normX * normX;
      const theta = THREE.MathUtils.clamp(baseAngle - lag, 0, Math.PI);

      const radius = bx;
      const x = Math.cos(theta) * radius;
      const y =
        Math.sin(theta) * radius +
        archFactor * Math.sin(normX * Math.PI) * 0.08 +
        yRest;
      // Subtle paper corner flutter near outer bottom corner
      const z = bz + archFactor * Math.sin(normX * Math.PI) * (bz / height) * 0.03;

      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    geom.computeVertexNormals();
  });

  return (
    <group>
      <mesh ref={meshRef} geometry={geom} castShadow receiveShadow>
        <meshStandardMaterial
          map={frontTexture}
          roughness={0.86}
          metalness={0.01}
          side={THREE.FrontSide}
        />
      </mesh>
      <mesh
        ref={backMeshRef}
        geometry={geom}
        position={[0, -0.001, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          map={backTexture}
          roughness={0.88}
          metalness={0.01}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

interface CatalogueBookProps {
  bookOpenProgress: number; // 0 = closed, 1 = fully open
  pageTurnValue: number; // 0..5 continuous float indicating active turn across 5 spreads
}

export function CatalogueBook({
  bookOpenProgress,
  pageTurnValue,
}: CatalogueBookProps) {
  const coverW = 1.46;
  const coverH = 1.98;
  const coverThick = 0.032;
  const pageW = 1.38;
  const pageH = 1.88;

  const coverTexture = useMemo(() => getBookCoverTexture(), []);
  const pageTextures = useMemo(() => {
    return CATALOGUE_SPREADS.map((spec) => ({
      left: getBookPageTexture(spec, "left"),
      right: getBookPageTexture(spec, "right"),
    }));
  }, []);

  const topCoverRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (topCoverRef.current) {
      // Closed = 0 rad (on top of right side), Open = PI rad (resting on left side)
      const angle = THREE.MathUtils.clamp(bookOpenProgress, 0, 1) * Math.PI;
      topCoverRef.current.rotation.z = angle;
    }
  });

  // Page block thickness visual
  const leftStackRatio = THREE.MathUtils.clamp(pageTurnValue / CATALOGUE_SPREADS.length, 0, 1);
  const rightStackHeight = Math.max(0.014, (1 - leftStackRatio) * 0.065);
  const leftStackHeight = Math.max(0.004, leftStackRatio * 0.065) * bookOpenProgress;

  return (
    <group position={[-0.02, 0.018, 0]}>
      {/* Bottom Hardcover (resting right of spine) */}
      <mesh
        position={[coverW / 2, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[coverW, coverThick, coverH]} />
        <meshStandardMaterial color="#EFE7DA" roughness={0.78} metalness={0.02} />
      </mesh>

      {/* Spine Bridge */}
      <mesh position={[0, 0.022, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 0.088, coverH]} />
        <meshStandardMaterial color="#E6DCCB" roughness={0.76} />
      </mesh>

      {/* Left-Side Resting Hardcover Underlay when Open */}
      <mesh
        position={[-coverW / 2, 0, 0]}
        castShadow
        receiveShadow
        visible={bookOpenProgress > 0.04}
      >
        <boxGeometry
          args={[
            coverW * Math.min(1, bookOpenProgress * 1.4),
            coverThick * 0.85,
            coverH,
          ]}
        />
        <meshStandardMaterial color="#EFE7DA" roughness={0.78} />
      </mesh>

      {/* Right Page Stack (visible paper edges & thickness) */}
      <mesh
        position={[pageW / 2 + 0.01, coverThick / 2 + rightStackHeight / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[pageW, rightStackHeight, pageH]} />
        <meshStandardMaterial color="#EBE2D2" roughness={0.9} />
      </mesh>

      {/* Left Page Stack */}
      {leftStackHeight > 0.005 && (
        <mesh
          position={[-pageW / 2 - 0.01, coverThick / 2 + leftStackHeight / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[pageW, leftStackHeight, pageH]} />
          <meshStandardMaterial color="#EBE2D2" roughness={0.9} />
        </mesh>
      )}

      {/* Hinged Top Hardcover (with WB Absolute Interiors Cover Texture) */}
      <group
        ref={topCoverRef}
        position={[0, coverThick / 2 + 0.068, 0]}
      >
        <mesh position={[coverW / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[coverW, coverThick, coverH]} />
          <meshStandardMaterial
            map={coverTexture}
            roughness={0.74}
            metalness={0.03}
          />
        </mesh>
      </group>

      {/* 5 Subdivided Curved Interactive Pages */}
      {bookOpenProgress > 0.25 &&
        CATALOGUE_SPREADS.map((spec, idx) => {
          // Spread idx=0 sits flat on right initially; turning from idx to idx+1 flips it left
          const turnProgress = THREE.MathUtils.clamp(pageTurnValue - idx, 0, 1);
          const nextLeftTex =
            pageTextures[Math.min(idx + 1, pageTextures.length - 1)].left;

          return (
            <CurvedPage
              key={spec.pageNum}
              width={pageW}
              height={pageH}
              turnProgress={turnProgress}
              yRest={coverThick / 2 + rightStackHeight + 0.003 + (4 - idx) * 0.0015}
              frontTexture={pageTextures[idx].right}
              backTexture={nextLeftTex}
            />
          );
        })}

      {/* Base Left-Page Backing for Chapter 1 */}
      {bookOpenProgress > 0.55 && (
        <mesh
          position={[-pageW / 2 - 0.01, coverThick / 2 + leftStackHeight + 0.004, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[pageW, pageH]} />
          <meshStandardMaterial map={pageTextures[0].left} roughness={0.86} />
        </mesh>
      )}
    </group>
  );
}
