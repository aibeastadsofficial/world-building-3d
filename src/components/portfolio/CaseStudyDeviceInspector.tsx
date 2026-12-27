"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Laptop, Smartphone, Tablet } from "lucide-react";
import type { PortfolioItemRecord } from "@/types/domain";

const DevicePreview3D = dynamic(
  () => import("@/components/three/DevicePreview3D").then((m) => m.DevicePreview3D),
  { ssr: false }
);

export function CaseStudyDeviceInspector({ item }: { item: PortfolioItemRecord }) {
  const [deviceMode, setDeviceMode] = useState<"laptop" | "tablet" | "mobile">("laptop");
  const [comparePct, setComparePct] = useState(50);

  const hasBeforeAfter = Boolean(item.beforeImageUrl && item.afterImageUrl);

  return (
    <div className="space-y-8">
      <div className="overflow-hidden rounded-3xl wb-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--wb-border)] px-6 py-4">
          <span className="font-mono text-xs uppercase tracking-widest text-[#00D9FF]">
            Interactive 3D Device Showcase (Drag to Rotate)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDeviceMode("laptop")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs ${
                deviceMode === "laptop" ? "bg-[#2563FF] text-white" : "border border-[var(--wb-border)]"
              }`}
            >
              <Laptop className="h-3.5 w-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode("tablet")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs ${
                deviceMode === "tablet" ? "bg-[#2563FF] text-white" : "border border-[var(--wb-border)]"
              }`}
            >
              <Tablet className="h-3.5 w-3.5" /> Tablet
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode("mobile")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs ${
                deviceMode === "mobile" ? "bg-[#2563FF] text-white" : "border border-[var(--wb-border)]"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> Mobile
            </button>
          </div>
        </div>
        <div className="h-[380px] sm:h-[480px] w-full bg-[#050507]">
          <DevicePreview3D
            title={item.title}
            subtitle={item.servicesProvided.join(" • ")}
            accentColor={item.accentColor}
            deviceMode={deviceMode}
          />
        </div>
      </div>

      {item.walkthroughVideoUrl && (
        <div className="overflow-hidden rounded-3xl wb-card p-6">
          <p className="wb-kicker mb-3">PROJECT WALKTHROUGH VIDEO</p>
          <video
            src={item.walkthroughVideoUrl}
            controls
            playsInline
            className="w-full rounded-2xl aspect-video bg-black"
          />
        </div>
      )}

      {hasBeforeAfter && (
        <div className="rounded-3xl wb-card p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="wb-kicker">BEFORE & AFTER TRANSFORMATION</p>
            <span className="font-mono text-xs text-[var(--wb-text-secondary)]">
              Split {comparePct}%
            </span>
          </div>
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl">
            <img src={item.afterImageUrl} alt="After transformation" className="h-full w-full object-cover" />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - comparePct}% 0 0)` }}
            >
              <img src={item.beforeImageUrl} alt="Before transformation" className="h-full w-full object-cover" />
            </div>
          </div>
          <input
            type="range"
            min={5}
            max={95}
            value={comparePct}
            onChange={(e) => setComparePct(Number(e.target.value))}
            aria-label="Before and after comparison slider"
            className="mt-4 w-full accent-[#00D9FF]"
          />
        </div>
      )}
    </div>
  );
}
