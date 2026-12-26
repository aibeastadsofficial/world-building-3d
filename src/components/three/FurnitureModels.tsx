"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { CatalogueModelKey } from "@/types/domain";
import {
  getCaneWeaveTexture,
  getFabricWeaveBump,
  getLeatherGrainBump,
  getWalnutWoodTextures,
} from "./proceduralTextures";

interface ModelProps {
  modelKey: CatalogueModelKey;
  primaryColor?: string;
  materialSlug?: string;
  emergeProgress?: number; // 0..1
  doorsOpen?: boolean;
  showDimensions?: boolean;
  dimensionsCm?: { width: number; depth: number; height: number };
  rotationOffset?: number;
  autoShowcaseSpin?: boolean;
}

function DimensionsOverlay({
  dimensionsCm,
  visible,
}: {
  dimensionsCm?: { width: number; depth: number; height: number };
  visible?: boolean;
}) {
  if (!visible || !dimensionsCm) return null;
  return (
    <Html position={[0, 0.92, 0]} center distanceFactor={5}>
      <div className="pointer-events-none px-3 py-1.5 rounded-full bg-[#30241C]/90 text-[#F7F1E7] text-[10px] tracking-[0.16em] uppercase whitespace-nowrap shadow-lg border border-[#C9B8A1]/40">
        {dimensionsCm.width} W × {dimensionsCm.depth} D × {dimensionsCm.height} H cm
      </div>
    </Html>
  );
}

function AccentChairAssembly({
  color,
  materialSlug,
}: {
  color: string;
  materialSlug: string;
}) {
  const walnut = useMemo(() => getWalnutWoodTextures("#6B442A"), []);
  const fabricBump = useMemo(() => getFabricWeaveBump(), []);
  const leatherBump = useMemo(() => getLeatherGrainBump(), []);
  const isLeather = materialSlug.includes("leather");
  const isVelvet = materialSlug.includes("velvet");

  return (
    <group>
      {/* Low-profile espresso base */}
      <RoundedBox args={[0.56, 0.05, 0.54]} radius={0.015} position={[0, 0.025, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#30241C" roughness={0.6} metalness={0.08} />
      </RoundedBox>

      {/* Dark curved side panels (bent walnut shell) */}
      <mesh position={[-0.275, 0.29, 0.01]} rotation={[0, 0, -0.06]} castShadow receiveShadow>
        <boxGeometry args={[0.04, 0.46, 0.56]} />
        <meshStandardMaterial
          map={walnut.map}
          bumpMap={walnut.bumpMap}
          bumpScale={0.015}
          roughness={0.44}
        />
      </mesh>
      <mesh position={[0.275, 0.29, 0.01]} rotation={[0, 0, 0.06]} castShadow receiveShadow>
        <boxGeometry args={[0.04, 0.46, 0.56]} />
        <meshStandardMaterial
          map={walnut.map}
          bumpMap={walnut.bumpMap}
          bumpScale={0.015}
          roughness={0.44}
        />
      </mesh>
      {/* Curved back walnut shell */}
      <RoundedBox args={[0.56, 0.46, 0.045]} radius={0.018} position={[0, 0.31, -0.26]} castShadow receiveShadow>
        <meshStandardMaterial
          map={walnut.map}
          bumpMap={walnut.bumpMap}
          bumpScale={0.015}
          roughness={0.44}
        />
      </RoundedBox>

      {/* Thick padded seat cushion */}
      <RoundedBox args={[0.51, 0.16, 0.52]} radius={0.045} position={[0, 0.17, 0.02]} castShadow receiveShadow>
        <meshStandardMaterial
          color={color}
          bumpMap={isLeather ? leatherBump : fabricBump}
          bumpScale={isLeather ? 0.008 : 0.016}
          roughness={isLeather ? 0.42 : isVelvet ? 0.88 : 0.92}
          metalness={0.02}
        />
      </RoundedBox>

      {/* Comfortable ergonomic back cushion */}
      <RoundedBox
        args={[0.49, 0.36, 0.13]}
        radius={0.045}
        position={[0, 0.39, -0.17]}
        rotation={[-0.14, 0, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={color}
          bumpMap={isLeather ? leatherBump : fabricBump}
          bumpScale={isLeather ? 0.008 : 0.016}
          roughness={isLeather ? 0.42 : isVelvet ? 0.88 : 0.92}
        />
      </RoundedBox>

      {/* Subtle stitched welt seam */}
      <mesh position={[0, 0.252, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.004, 8, 32]} />
        <meshStandardMaterial color="#A79A88" roughness={0.85} />
      </mesh>
    </group>
  );
}

function LivingRoomDiorama({
  color,
  emergeProgress,
}: {
  color: string;
  emergeProgress: number;
}) {
  const walnut = useMemo(() => getWalnutWoodTextures("#795238"), []);
  const fabricBump = useMemo(() => getFabricWeaveBump(), []);

  // Coordinated staggered timing for miniature architectural diorama
  const rugScale = THREE.MathUtils.clamp(emergeProgress * 3.2, 0.01, 1);
  const sofaScale = THREE.MathUtils.clamp((emergeProgress - 0.1) * 2.2, 0.01, 1);
  const tableScale = THREE.MathUtils.clamp((emergeProgress - 0.28) * 2.4, 0.01, 1);
  const accentScale = THREE.MathUtils.clamp((emergeProgress - 0.46) * 2.4, 0.01, 1);

  return (
    <group>
      {/* Textured area rug */}
      <group scale={[rugScale, 1, rugScale]}>
        <RoundedBox args={[1.08, 0.014, 0.84]} radius={0.005} position={[0, 0.007, 0.04]} receiveShadow>
          <meshStandardMaterial color="#E2D6C3" bumpMap={fabricBump} bumpScale={0.02} roughness={0.96} />
        </RoundedBox>
      </group>

      {/* Curved sectional sofa emerging first */}
      <group scale={[sofaScale, sofaScale, sofaScale]} position={[0, 0.014, -0.14]}>
        <RoundedBox args={[0.78, 0.13, 0.34]} radius={0.04} position={[0, 0.08, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={color} bumpMap={fabricBump} bumpScale={0.014} roughness={0.88} />
        </RoundedBox>
        <RoundedBox args={[0.32, 0.13, 0.36]} radius={0.04} position={[-0.25, 0.08, 0.22]} castShadow receiveShadow>
          <meshStandardMaterial color={color} bumpMap={fabricBump} bumpScale={0.014} roughness={0.88} />
        </RoundedBox>
        <RoundedBox args={[0.8, 0.22, 0.1]} radius={0.035} position={[0, 0.2, -0.13]} castShadow>
          <meshStandardMaterial color={color} bumpMap={fabricBump} bumpScale={0.014} roughness={0.9} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.2, 0.56]} radius={0.035} position={[-0.36, 0.17, 0.11]} castShadow>
          <meshStandardMaterial color={color} bumpMap={fabricBump} bumpScale={0.014} roughness={0.9} />
        </RoundedBox>
      </group>

      {/* Nested walnut coffee tables */}
      <group scale={[tableScale, tableScale, tableScale]} position={[0.08, 0.014, 0.16]}>
        <mesh position={[-0.06, 0.09, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.025, 28]} />
          <meshStandardMaterial map={walnut.map} bumpMap={walnut.bumpMap} roughness={0.42} />
        </mesh>
        <mesh position={[-0.06, 0.045, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 0.09, 18]} />
          <meshStandardMaterial color="#5A3A25" roughness={0.5} />
        </mesh>
        <mesh position={[0.13, 0.065, 0.06]} castShadow receiveShadow>
          <cylinderGeometry args={[0.095, 0.095, 0.022, 24]} />
          <meshStandardMaterial map={walnut.map} roughness={0.46} />
        </mesh>
        <mesh position={[0.13, 0.032, 0.06]} castShadow>
          <cylinderGeometry args={[0.035, 0.04, 0.065, 16]} />
          <meshStandardMaterial color="#30241C" roughness={0.5} />
        </mesh>
      </group>

      {/* Rust & Ivory cushions, floor lamp, plant, and walnut storage cabinet */}
      <group scale={[accentScale, accentScale, accentScale]}>
        {/* Rust & White Cushions */}
        <RoundedBox args={[0.1, 0.1, 0.05]} radius={0.015} position={[-0.18, 0.21, -0.18]} rotation={[0.25, 0.2, 0.1]} castShadow>
          <meshStandardMaterial color="#9E5B40" roughness={0.86} />
        </RoundedBox>
        <RoundedBox args={[0.09, 0.09, 0.045]} radius={0.015} position={[0.16, 0.21, -0.18]} rotation={[0.25, -0.25, -0.1]} castShadow>
          <meshStandardMaterial color="#F7F1E7" roughness={0.88} />
        </RoundedBox>

        {/* Brass Floor Lamp */}
        <group position={[-0.44, 0.014, -0.22]}>
          <mesh position={[0, 0.01, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.065, 0.018, 20]} />
            <meshStandardMaterial color="#EFE9DF" roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.26, 0]} castShadow>
            <cylinderGeometry args={[0.01, 0.01, 0.5, 12]} />
            <meshStandardMaterial color="#B89758" metalness={0.86} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.085, 0.1, 20]} />
            <meshStandardMaterial color="#F7F1E7" emissive="#FFE3B3" emissiveIntensity={0.28} roughness={0.85} />
          </mesh>
        </group>

        {/* Indoor olive plant in ceramic planter */}
        <group position={[0.42, 0.014, -0.24]}>
          <mesh position={[0, 0.065, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.042, 0.13, 18]} />
            <meshStandardMaterial color="#C9B8A1" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.19, 0]} castShadow>
            <dodecahedronGeometry args={[0.085, 1]} />
            <meshStandardMaterial color="#62634B" roughness={0.82} />
          </mesh>
          <mesh position={[0.03, 0.25, -0.02]} castShadow>
            <dodecahedronGeometry args={[0.06, 1]} />
            <meshStandardMaterial color="#74765A" roughness={0.82} />
          </mesh>
        </group>

        {/* Wooden Storage Cabinet */}
        <RoundedBox args={[0.32, 0.18, 0.12]} radius={0.01} position={[0.32, 0.104, 0.28]} castShadow receiveShadow>
          <meshStandardMaterial map={walnut.map} roughness={0.45} />
        </RoundedBox>
      </group>
    </group>
  );
}

function WalnutSideboardAssembly({
  woodColor,
  doorsOpen,
}: {
  woodColor: string;
  doorsOpen: boolean;
}) {
  const walnut = useMemo(() => getWalnutWoodTextures(woodColor), [woodColor]);
  const caneTex = useMemo(() => getCaneWeaveTexture(), []);

  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const topDrawerRef = useRef<THREE.Group>(null);
  const bottomDrawerRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const targetRot = doorsOpen ? 1.15 : 0;
    const targetPull = doorsOpen ? 0.14 : 0;
    const speed = Math.min(1, delta * 5.5);

    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        leftDoorRef.current.rotation.y,
        -targetRot,
        speed
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        rightDoorRef.current.rotation.y,
        targetRot,
        speed
      );
    }
    if (topDrawerRef.current) {
      topDrawerRef.current.position.z = THREE.MathUtils.lerp(
        topDrawerRef.current.position.z,
        0.165 + targetPull,
        speed
      );
    }
    if (bottomDrawerRef.current) {
      bottomDrawerRef.current.position.z = THREE.MathUtils.lerp(
        bottomDrawerRef.current.position.z,
        0.165 + targetPull * 0.65,
        speed
      );
    }
  });

  const legPositions: [number, number, number][] = [
    [-0.45, 0.08, 0.13],
    [0.45, 0.08, 0.13],
    [-0.45, 0.08, -0.13],
    [0.45, 0.08, -0.13],
  ];

  return (
    <group>
      {/* Tapered Legs */}
      {legPositions.map((pos, i) => (
        <mesh key={i} position={pos} castShadow>
          <cylinderGeometry args={[0.016, 0.01, 0.16, 12]} />
          <meshStandardMaterial color="#30241C" roughness={0.5} metalness={0.15} />
        </mesh>
      ))}

      {/* Main Walnut Casework */}
      <RoundedBox args={[1.02, 0.34, 0.32]} radius={0.012} position={[0, 0.33, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={walnut.map} bumpMap={walnut.bumpMap} bumpScale={0.014} roughness={0.44} />
      </RoundedBox>

      {/* Interior shadow niche visible when doors open */}
      <mesh position={[0, 0.33, 0.04]}>
        <boxGeometry args={[0.94, 0.28, 0.24]} />
        <meshStandardMaterial color="#3A271B" roughness={0.75} />
      </mesh>

      {/* Left Hinged Cane Door */}
      <group ref={leftDoorRef} position={[-0.49, 0.33, 0.162]}>
        <mesh position={[0.145, 0, 0]} castShadow>
          <boxGeometry args={[0.285, 0.295, 0.018]} />
          <meshStandardMaterial map={walnut.map} roughness={0.46} />
        </mesh>
        <mesh position={[0.145, 0, 0.01]}>
          <planeGeometry args={[0.23, 0.24]} />
          <meshStandardMaterial map={caneTex} roughness={0.72} />
        </mesh>
        <mesh position={[0.26, 0, 0.02]}>
          <sphereGeometry args={[0.011, 12, 12]} />
          <meshStandardMaterial color="#B89758" metalness={0.88} roughness={0.25} />
        </mesh>
      </group>

      {/* Right Hinged Cane Door */}
      <group ref={rightDoorRef} position={[0.49, 0.33, 0.162]}>
        <mesh position={[-0.145, 0, 0]} castShadow>
          <boxGeometry args={[0.285, 0.295, 0.018]} />
          <meshStandardMaterial map={walnut.map} roughness={0.46} />
        </mesh>
        <mesh position={[-0.145, 0, 0.01]}>
          <planeGeometry args={[0.23, 0.24]} />
          <meshStandardMaterial map={caneTex} roughness={0.72} />
        </mesh>
        <mesh position={[-0.26, 0, 0.02]}>
          <sphereGeometry args={[0.011, 12, 12]} />
          <meshStandardMaterial color="#B89758" metalness={0.88} roughness={0.25} />
        </mesh>
      </group>

      {/* Central Top Drawer */}
      <group ref={topDrawerRef} position={[0, 0.405, 0.165]}>
        <mesh castShadow>
          <boxGeometry args={[0.35, 0.135, 0.02]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
        <mesh position={[0, 0, 0.016]}>
          <boxGeometry args={[0.09, 0.012, 0.012]} />
          <meshStandardMaterial color="#B89758" metalness={0.88} roughness={0.25} />
        </mesh>
      </group>

      {/* Central Bottom Drawer */}
      <group ref={bottomDrawerRef} position={[0, 0.255, 0.165]}>
        <mesh castShadow>
          <boxGeometry args={[0.35, 0.135, 0.02]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
        <mesh position={[0, 0, 0.016]}>
          <boxGeometry args={[0.09, 0.012, 0.012]} />
          <meshStandardMaterial color="#B89758" metalness={0.88} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

function OliveSectionalAssembly({
  color,
  materialSlug,
}: {
  color: string;
  materialSlug: string;
}) {
  const leatherBump = useMemo(() => getLeatherGrainBump(), []);
  const fabricBump = useMemo(() => getFabricWeaveBump(), []);
  const walnut = useMemo(() => getWalnutWoodTextures("#795238"), []);
  const isFabric = materialSlug.includes("linen") || materialSlug.includes("tweed");

  const upholsteryProps = {
    color,
    bumpMap: isFabric ? fabricBump : leatherBump,
    bumpScale: isFabric ? 0.014 : 0.008,
    roughness: isFabric ? 0.88 : 0.38,
    metalness: isFabric ? 0.01 : 0.06,
  };

  return (
    <group>
      {/* Low architectural plinth */}
      <mesh position={[-0.08, 0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.05, 0.44]} />
        <meshStandardMaterial color="#30241C" roughness={0.5} />
      </mesh>
      <mesh position={[-0.31, 0.025, 0.26]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.05, 0.38]} />
        <meshStandardMaterial color="#30241C" roughness={0.5} />
      </mesh>

      {/* Modular seat cushions */}
      <RoundedBox args={[0.29, 0.14, 0.44]} radius={0.035} position={[-0.37, 0.12, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...upholsteryProps} />
      </RoundedBox>
      <RoundedBox args={[0.29, 0.14, 0.44]} radius={0.035} position={[-0.08, 0.12, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...upholsteryProps} />
      </RoundedBox>
      <RoundedBox args={[0.29, 0.14, 0.44]} radius={0.035} position={[0.21, 0.12, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...upholsteryProps} />
      </RoundedBox>
      {/* Chaise lounge extension */}
      <RoundedBox args={[0.42, 0.14, 0.38]} radius={0.035} position={[-0.31, 0.12, 0.36]} castShadow receiveShadow>
        <meshStandardMaterial {...upholsteryProps} />
      </RoundedBox>

      {/* Backrest & Armrests */}
      <RoundedBox args={[0.92, 0.26, 0.12]} radius={0.04} position={[-0.08, 0.25, -0.18]} castShadow>
        <meshStandardMaterial {...upholsteryProps} />
      </RoundedBox>
      <RoundedBox args={[0.11, 0.22, 0.46]} radius={0.035} position={[-0.49, 0.21, 0]} castShadow>
        <meshStandardMaterial {...upholsteryProps} />
      </RoundedBox>

      {/* Soft Back Cushions */}
      {[-0.35, -0.08, 0.19].map((x, idx) => (
        <RoundedBox
          key={idx}
          args={[0.25, 0.2, 0.1]}
          radius={0.035}
          position={[x, 0.27, -0.09]}
          rotation={[-0.18, 0, 0]}
          castShadow
        >
          <meshStandardMaterial {...upholsteryProps} />
        </RoundedBox>
      ))}

      {/* Integrated Walnut Side Table */}
      <RoundedBox args={[0.24, 0.18, 0.44]} radius={0.014} position={[0.47, 0.1, 0.01]} castShadow receiveShadow>
        <meshStandardMaterial map={walnut.map} bumpMap={walnut.bumpMap} roughness={0.4} />
      </RoundedBox>
    </group>
  );
}

function LoungeChairAssembly({ color }: { color: string }) {
  const fabricBump = useMemo(() => getFabricWeaveBump(), []);

  return (
    <group>
      {/* Low-profile base */}
      <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.28, 0.05, 32]} />
        <meshStandardMaterial color="#30241C" roughness={0.55} />
      </mesh>
      {/* Rounded sculptural body */}
      <mesh position={[0, 0.26, -0.02]} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.3, 0.34, 32, 1, false, Math.PI * 0.65, Math.PI * 1.7]} />
        <meshStandardMaterial color={color} bumpMap={fabricBump} bumpScale={0.022} roughness={0.94} side={THREE.DoubleSide} />
      </mesh>
      {/* Thick cushioned circular seat */}
      <mesh position={[0, 0.15, 0.02]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.27, 0.14, 32]} />
        <meshStandardMaterial color={color} bumpMap={fabricBump} bumpScale={0.02} roughness={0.92} />
      </mesh>
      {/* Soft curved backrest pillow */}
      <RoundedBox args={[0.42, 0.26, 0.12]} radius={0.055} position={[0, 0.31, -0.17]} rotation={[-0.2, 0, 0]} castShadow>
        <meshStandardMaterial color={color} bumpMap={fabricBump} bumpScale={0.02} roughness={0.94} />
      </RoundedBox>
    </group>
  );
}

function AuxiliaryCollectionAssembly({
  modelKey,
  color,
}: {
  modelKey: CatalogueModelKey;
  color: string;
}) {
  const walnut = useMemo(() => getWalnutWoodTextures("#795238"), []);
  const fabricBump = useMemo(() => getFabricWeaveBump(), []);

  switch (modelKey) {
    case "coffee-table":
      return (
        <group>
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.28, 28]} />
            <meshStandardMaterial map={walnut.map} roughness={0.46} />
          </mesh>
          <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.46, 0.46, 0.04, 36]} />
            <meshStandardMaterial color={color} roughness={0.22} metalness={0.04} />
          </mesh>
        </group>
      );
    case "dining-table":
      return (
        <group>
          <mesh position={[-0.3, 0.19, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.1, 0.38, 24]} />
            <meshStandardMaterial map={walnut.map} roughness={0.48} />
          </mesh>
          <mesh position={[0.3, 0.19, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.1, 0.38, 24]} />
            <meshStandardMaterial map={walnut.map} roughness={0.48} />
          </mesh>
          <RoundedBox args={[1.05, 0.05, 0.52]} radius={0.015} position={[0, 0.4, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={walnut.map} color={color} roughness={0.42} />
          </RoundedBox>
        </group>
      );
    case "bed-frame":
      return (
        <group>
          <RoundedBox args={[0.92, 0.1, 0.96]} radius={0.015} position={[0, 0.08, 0.02]} castShadow>
            <meshStandardMaterial map={walnut.map} roughness={0.46} />
          </RoundedBox>
          <RoundedBox args={[0.84, 0.14, 0.88]} radius={0.03} position={[0, 0.18, 0.04]} castShadow>
            <meshStandardMaterial color="#F7F1E7" bumpMap={fabricBump} roughness={0.9} />
          </RoundedBox>
          <RoundedBox args={[0.98, 0.44, 0.08]} radius={0.03} position={[0, 0.27, -0.44]} castShadow>
            <meshStandardMaterial color={color} bumpMap={fabricBump} roughness={0.9} />
          </RoundedBox>
        </group>
      );
    case "wardrobe":
      return (
        <group>
          <RoundedBox args={[0.78, 0.86, 0.28]} radius={0.012} position={[0, 0.43, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#30241C" roughness={0.5} metalness={0.35} />
          </RoundedBox>
          {[-0.24, 0, 0.24].map((x, i) => (
            <mesh key={i} position={[x, 0.43, 0.145]} castShadow>
              <boxGeometry args={[0.22, 0.8, 0.015]} />
              <meshStandardMaterial map={i === 1 ? undefined : walnut.map} color={i === 1 ? color : "#FFFFFF"} roughness={0.45} />
            </mesh>
          ))}
        </group>
      );
    case "floor-lamp":
      return (
        <group>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.04, 28]} />
            <meshStandardMaterial color="#EFE9DF" roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 0.78, 16]} />
            <meshStandardMaterial color={color} metalness={0.85} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.78, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.18, 0.2, 28]} />
            <meshStandardMaterial color="#F7F1E7" emissive="#FFE2B0" emissiveIntensity={0.25} roughness={0.85} />
          </mesh>
        </group>
      );
    default:
      return (
        <group>
          <mesh position={[-0.18, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 0.28, 24]} />
            <meshStandardMaterial color="#E8DFD1" roughness={0.75} />
          </mesh>
          <mesh position={[0.04, 0.21, -0.02]} castShadow>
            <cylinderGeometry args={[0.1, 0.13, 0.42, 24]} />
            <meshStandardMaterial color="#62634B" roughness={0.7} />
          </mesh>
          <mesh position={[0.24, 0.1, 0.06]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.2, 24]} />
            <meshStandardMaterial color={color} roughness={0.45} />
          </mesh>
        </group>
      );
  }
}

export function FurnitureModelRenderer({
  modelKey,
  primaryColor = "#DDD2C1",
  materialSlug = "tweed-ivory",
  emergeProgress = 1,
  doorsOpen = false,
  showDimensions = false,
  dimensionsCm,
  rotationOffset = 0,
  autoShowcaseSpin = false,
}: ModelProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const p = THREE.MathUtils.clamp(emergeProgress, 0, 1);
    // Stage 1-4: Smoothly transition from flat illustration on page (y=0, flat) to full 3D miniature
    const scaleY = THREE.MathUtils.lerp(0.03, 1, THREE.MathUtils.smoothstep(p, 0.08, 0.72));
    const scaleXZ = THREE.MathUtils.lerp(0.68, 1, THREE.MathUtils.smoothstep(p, 0.12, 0.78));
    const liftY = THREE.MathUtils.lerp(0.0, 0.04, THREE.MathUtils.smoothstep(p, 0.15, 0.65));

    groupRef.current.scale.set(scaleXZ, scaleY, scaleXZ);
    groupRef.current.position.y = liftY;

    const baseSpin = autoShowcaseSpin
      ? Math.sin(clock.getElapsedTime() * 0.45) * 0.25 + p * 0.35
      : p * 0.25;
    groupRef.current.rotation.y = baseSpin + rotationOffset;
  });

  if (emergeProgress <= 0.01) return null;

  return (
    <group ref={groupRef}>
      {modelKey === "accent-chair" && (
        <AccentChairAssembly color={primaryColor} materialSlug={materialSlug} />
      )}
      {modelKey === "living-room" && (
        <LivingRoomDiorama color={primaryColor} emergeProgress={emergeProgress} />
      )}
      {modelKey === "walnut-sideboard" && (
        <WalnutSideboardAssembly woodColor={primaryColor} doorsOpen={doorsOpen} />
      )}
      {modelKey === "olive-sectional" && (
        <OliveSectionalAssembly color={primaryColor} materialSlug={materialSlug} />
      )}
      {modelKey === "lounge-chair" && <LoungeChairAssembly color={primaryColor} />}
      {modelKey !== "accent-chair" &&
        modelKey !== "living-room" &&
        modelKey !== "walnut-sideboard" &&
        modelKey !== "olive-sectional" &&
        modelKey !== "lounge-chair" && (
          <AuxiliaryCollectionAssembly modelKey={modelKey} color={primaryColor} />
        )}

      <DimensionsOverlay dimensionsCm={dimensionsCm} visible={showDimensions && emergeProgress > 0.75} />
    </group>
  );
}
