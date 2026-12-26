"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { WbLogo } from "@/components/brand/WbLogo";
import { useShowcaseStore } from "@/store/useShowcaseStore";

export function CinematicLoader() {
  const assetsReady = useShowcaseStore((s) => s.assetsReady);
  const loadingProgress = useShowcaseStore((s) => s.loadingProgress);
  const introDismissed = useShowcaseStore((s) => s.introDismissed);
  const dismissIntro = useShowcaseStore((s) => s.dismissIntro);
  const setLightweightMode = useShowcaseStore((s) => s.setLightweightMode);
  const [visualPct, setVisualPct] = useState(14);

  useEffect(() => {
    if (assetsReady) {
      setVisualPct(100);
      const timer = setTimeout(() => {
        dismissIntro();
      }, 280);
      return () => clearTimeout(timer);
    }

    const interval = setInterval(() => {
      setVisualPct((prev) => {
        const target = Math.max(prev, loadingProgress, 84);
        if (prev >= target) return prev;
        return Math.min(95, prev + 8);
      });
    }, 120);

    // Safety net: never artificially stall on slow devices
    const safety = setTimeout(() => {
      dismissIntro();
    }, 2800);

    return () => {
      clearInterval(interval);
      clearTimeout(safety);
    };
  }, [assetsReady, loadingProgress, dismissIntro]);

  return (
    <AnimatePresence>
      {!introDismissed && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 bg-[#F7F1E7] flex flex-col items-center justify-center px-6"
          role="status"
          aria-live="polite"
        >
          <div className="max-w-md w-full flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <WbLogo variant="dark" />
            </motion.div>

            <p className="mt-8 font-editorial text-xl sm:text-2xl text-[#30241C] tracking-wide">
              Preparing Your Design Experience
            </p>

            <div className="mt-5 w-64 h-[2px] bg-[#E8DFD1] overflow-hidden rounded-full">
              <motion.div
                className="h-full bg-[#795238]"
                animate={{ width: `${visualPct}%` }}
                transition={{ duration: 0.25 }}
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs">
              <button
                type="button"
                onClick={dismissIntro}
                className="px-4 py-2 rounded-full border border-[#A79A88]/50 text-[#30241C] hover:bg-[#E8DFD1] transition tracking-[0.14em] uppercase"
              >
                Skip Intro
              </button>
              <button
                type="button"
                onClick={() => setLightweightMode(true)}
                className="px-4 py-2 rounded-full text-[#777067] hover:text-[#30241C] underline underline-offset-4 transition"
              >
                Use Lightweight Mode
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
