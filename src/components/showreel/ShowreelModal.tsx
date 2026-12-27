"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import type { ShowreelVideoRecord } from "@/types/domain";
import { useAgencyStore } from "@/store/useAgencyStore";
import { ShowreelPlayer } from "@/components/showreel/ShowreelPlayer";

export function ShowreelModal({ showreel }: { showreel: ShowreelVideoRecord }) {
  const showreelOpen = useAgencyStore((s) => s.showreelOpen);
  const setShowreelOpen = useAgencyStore((s) => s.setShowreelOpen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowreelOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setShowreelOpen]);

  if (!showreelOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="WORLD BUILDERS Company Showreel"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 p-4 sm:p-8 backdrop-blur-xl"
    >
      <div className="relative w-full max-w-6xl">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#00D9FF]">
              WORLD BUILDERS SHOWREEL
            </p>
            <h2 className="font-heading text-lg sm:text-xl font-semibold text-white">
              {showreel.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowreelOpen(false)}
            aria-label="Close Showreel"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:border-[#00D9FF] hover:text-[#00D9FF] transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ShowreelPlayer showreel={showreel} autoPlayMuted />
      </div>
    </div>
  );
}
