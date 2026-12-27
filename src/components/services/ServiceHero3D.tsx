"use client";

import React from "react";
import dynamic from "next/dynamic";

const JourneySceneCanvas = dynamic(
  () => import("@/components/three/JourneySceneCanvas").then((m) => m.JourneySceneCanvas),
  { ssr: false }
);

export function ServiceHero3D({ sceneIndex, label }: { sceneIndex: number; label: string }) {
  return (
    <div className="overflow-hidden rounded-3xl wb-card shadow-[0_24px_80px_rgba(5,5,7,0.5)]">
      <div className="flex items-center justify-between border-b border-[var(--wb-border)] px-5 py-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#00D9FF]">
          INTERACTIVE 3D STAGE // {label.toUpperCase()}
        </span>
      </div>
      <div className="h-[340px] sm:h-[420px] w-full bg-[#050507]">
        <JourneySceneCanvas activeScene={sceneIndex} progress={sceneIndex / 5} />
      </div>
    </div>
  );
}
