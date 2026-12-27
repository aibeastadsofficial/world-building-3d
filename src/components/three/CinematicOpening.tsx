"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SkipForward } from "lucide-react";
import { useAgencyStore } from "@/store/useAgencyStore";

function OpeningWorldMesh({ elapsedRef }: { elapsedRef: React.MutableRefObject<number> }) {
  const pointsRef = useRef<THREE.Points>(null);
  const structuresRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);

  const count = 1800;
  const { startPositions, globePositions, colors } = useMemo(() => {
    const start = new Float32Array(count * 3);
    const globe = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);

    const cBlue = new THREE.Color("#2563FF");
    const cCyan = new THREE.Color("#00D9FF");
    const cPurple = new THREE.Color("#7C3AED");

    for (let i = 0; i < count; i++) {
      // Initial scattered particle field
      start[i * 3] = (Math.random() - 0.5) * 18;
      start[i * 3 + 1] = (Math.random() - 0.5) * 12;
      start[i * 3 + 2] = (Math.random() - 0.5) * 14;

      // Fibonacci sphere target
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 2.35;
      globe[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      globe[i * 3 + 1] = r * Math.cos(phi);
      globe[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const mix = i % 3 === 0 ? cCyan : i % 3 === 1 ? cBlue : cPurple;
      cols[i * 3] = mix.r;
      cols[i * 3 + 1] = mix.g;
      cols[i * 3 + 2] = mix.b;
    }

    return { startPositions: start, globePositions: globe, colors: cols };
  }, []);

  const currentPositions = useMemo(() => new Float32Array(startPositions), [startPositions]);

  // Miniature towers & floating UI cards on sphere surface
  const monuments = useMemo(() => {
    const list: { pos: [number, number, number]; quat: THREE.Quaternion; h: number; isCard: boolean }[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < 18; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 18);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i * 1.7;
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta)
      ).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
      const r = 2.48;
      list.push({
        pos: [dir.x * r, dir.y * r, dir.z * r],
        quat,
        h: 0.25 + (i % 4) * 0.14,
        isCard: i % 3 === 0,
      });
    }
    return list;
  }, []);

  useFrame((state, delta) => {
    const t = elapsedRef.current;

    // Phase 1 (0-2s): particle drift, Phase 2 (2-4s): assemble into globe
    const assemble = THREE.MathUtils.clamp((t - 1.5) / 2.3, 0, 1);
    const eased = 1 - Math.pow(1 - assemble, 3);

    if (pointsRef.current) {
      const posAttr = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < count * 3; i++) {
        arr[i] = THREE.MathUtils.lerp(startPositions[i], globePositions[i], eased);
      }
      posAttr.needsUpdate = true;
      pointsRef.current.rotation.y += delta * 0.26;
    }

    // Phase 3 (4-6s): world structures emerge
    const worldGrow = THREE.MathUtils.clamp((t - 3.8) / 1.8, 0, 1);
    if (structuresRef.current) {
      structuresRef.current.scale.setScalar(0.001 + worldGrow * 0.999);
      structuresRef.current.rotation.y += delta * 0.26;
    }

    if (ringsRef.current) {
      ringsRef.current.scale.setScalar(0.2 + worldGrow * 0.8);
      ringsRef.current.rotation.z += delta * 0.18;
      ringsRef.current.rotation.x = Math.sin(t * 0.5) * 0.25;
    }

    // Phase 4 (6-8s): smooth camera push
    const camPush = THREE.MathUtils.clamp((t - 6.0) / 2.5, 0, 1);
    state.camera.position.z = THREE.MathUtils.lerp(8.2, 6.2, camPush);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 4, 6]} intensity={2.6} color="#00D9FF" />
      <pointLight position={[-5, -4, 4]} intensity={2.0} color="#7C3AED" />

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[currentPositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.055} vertexColors transparent opacity={0.92} sizeAttenuation />
      </points>

      <group ref={structuresRef}>
        <mesh>
          <sphereGeometry args={[2.28, 32, 32]} />
          <meshStandardMaterial
            color="#080F20"
            metalness={0.8}
            roughness={0.25}
            transparent
            opacity={0.75}
          />
        </mesh>
        {monuments.map((m, idx) => (
          <group key={idx} position={m.pos} quaternion={m.quat}>
            {m.isCard ? (
              <mesh position={[0, 0.22, 0]}>
                <boxGeometry args={[0.38, 0.24, 0.03]} />
                <meshStandardMaterial
                  color="#00D9FF"
                  emissive="#2563FF"
                  emissiveIntensity={1.1}
                  metalness={0.7}
                  roughness={0.2}
                />
              </mesh>
            ) : (
              <mesh position={[0, m.h / 2, 0]}>
                <boxGeometry args={[0.14, m.h, 0.14]} />
                <meshStandardMaterial
                  color="#C0C7D1"
                  emissive="#2563FF"
                  emissiveIntensity={0.45}
                  metalness={0.85}
                  roughness={0.2}
                />
              </mesh>
            )}
          </group>
        ))}
      </group>

      <group ref={ringsRef}>
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[3.15, 0.015, 16, 120]} />
          <meshBasicMaterial color="#00D9FF" transparent opacity={0.55} />
        </mesh>
        <mesh rotation={[-Math.PI / 4, Math.PI / 5, 0]}>
          <torusGeometry args={[3.55, 0.012, 16, 120]} />
          <meshBasicMaterial color="#7C3AED" transparent opacity={0.45} />
        </mesh>
      </group>
    </>
  );
}

export function CinematicOpening() {
  const introOpen = useAgencyStore((s) => s.introOpen);
  const setIntroOpen = useAgencyStore((s) => s.setIntroOpen);
  const reducedMotion = useAgencyStore((s) => s.reducedMotion);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const seen = sessionStorage.getItem("wb_intro_seen");
      if (!seen && !reducedMotion) {
        setIntroOpen(true);
      }
    } catch {}
  }, [reducedMotion, setIntroOpen]);

  useEffect(() => {
    if (!introOpen) {
      elapsedRef.current = 0;
      setElapsed(0);
      return;
    }

    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const sec = (now - start) / 1000;
      elapsedRef.current = sec;
      setElapsed(sec);
      if (sec >= 9.6) {
        try {
          sessionStorage.setItem("wb_intro_seen", "1");
        } catch {}
        setIntroOpen(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        try {
          sessionStorage.setItem("wb_intro_seen", "1");
        } catch {}
        setIntroOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
  }, [introOpen, setIntroOpen]);

  const skipIntro = () => {
    try {
      sessionStorage.setItem("wb_intro_seen", "1");
    } catch {}
    setIntroOpen(false);
  };

  if (!introOpen) return null;

  const phaseLabel =
    elapsed < 2
      ? "01 / INITIALIZING DIGITAL SPACE"
      : elapsed < 4
        ? "02 / ASSEMBLING DIGITAL GLOBE"
        : elapsed < 6
          ? "03 / CONNECTING WORLDS & INTERFACES"
          : elapsed < 8
            ? "04 / WORLD BUILDERS"
            : "05 / ENTERING EXPERIENCE";

  const showBrandReveal = elapsed >= 5.8;
  const fadingOut = elapsed >= 8.5;

  return (
    <div
      role="dialog"
      aria-label="WORLD BUILDERS Cinematic Brand Introduction"
      className={`fixed inset-0 z-[100] bg-[#050507] transition-opacity duration-1000 ${
        fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <Canvas camera={{ position: [0, 0, 8.2], fov: 45 }} dpr={[1, 1.5]}>
        <OpeningWorldMesh elapsedRef={elapsedRef} />
      </Canvas>

      {/* Top HUD */}
      <div className="pointer-events-none fixed inset-x-0 top-0 flex items-center justify-between px-6 py-6">
        <span className="font-mono text-[11px] tracking-[0.28em] text-[#00D9FF]">
          {phaseLabel}
        </span>
        <button
          type="button"
          onClick={skipIntro}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-xs font-medium text-white backdrop-blur-md hover:border-[#00D9FF] hover:text-[#00D9FF] transition"
        >
          Skip Intro
          <SkipForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 6-8s Brand Reveal */}
      <div
        className={`pointer-events-none fixed inset-0 flex flex-col items-center justify-center px-6 text-center transition-all duration-1000 ${
          showBrandReveal ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
      >
        <div className="rounded-3xl bg-[#050507]/60 px-8 py-6 backdrop-blur-md border border-white/10 shadow-[0_0_80px_rgba(37,99,255,0.35)]">
          <h2 className="font-heading wb-metallic-text text-4xl sm:text-6xl md:text-7xl font-bold tracking-[0.18em]">
            WORLD BUILDERS
          </h2>
          <p className="font-promo mt-3 text-sm sm:text-lg tracking-[0.16em] uppercase text-[#C0C7D1]">
            Building the Future of Digital Business.
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 mx-auto max-w-md px-6">
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#2563FF] via-[#00D9FF] to-[#7C3AED] transition-all duration-100"
            style={{ width: `${Math.min(100, (elapsed / 9.6) * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
