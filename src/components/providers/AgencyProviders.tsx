"use client";

import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { useAgencyStore } from "@/store/useAgencyStore";

function CustomCursor() {
  const reducedMotion = useAgencyStore((s) => s.reducedMotion);
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine || reducedMotion) {
      setEnabled(false);
      return;
    }
    setEnabled(true);

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, input, select, textarea, [data-cursor='interactive']")
      );
      setHovered(interactive);
    };

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${hovered ? 1.5 : 1})`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion, hovered]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden="true">
      <div
        ref={dotRef}
        className="fixed left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-[#00D9FF] shadow-[0_0_10px_#00D9FF]"
      />
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 -ml-4 -mt-4 h-8 w-8 rounded-full border transition-colors duration-200 ${
          hovered ? "border-[#00D9FF] bg-[#2563FF]/10" : "border-[#C0C7D1]/35"
        }`}
      />
    </div>
  );
}

export function AgencyProviders({ children }: { children: React.ReactNode }) {
  const setTheme = useAgencyStore((s) => s.setTheme);
  const setReducedMotion = useAgencyStore((s) => s.setReducedMotion);
  const reducedMotion = useAgencyStore((s) => s.reducedMotion);
  const showreelOpen = useAgencyStore((s) => s.showreelOpen);
  const megaMenuOpen = useAgencyStore((s) => s.megaMenuOpen);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("wb_theme");
      if (saved === "light" || saved === "dark") {
        setTheme(saved);
      } else {
        setTheme("dark");
      }
    } catch {
      setTheme("dark");
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setTheme, setReducedMotion]);

  useEffect(() => {
    if (reducedMotion || showreelOpen || megaMenuOpen) return;
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reducedMotion, showreelOpen, megaMenuOpen]);

  return (
    <>
      <CustomCursor />
      {children}
    </>
  );
}
