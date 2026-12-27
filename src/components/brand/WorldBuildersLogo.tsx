"use client";

import React from "react";

interface WorldBuildersLogoProps {
  compact?: boolean;
  className?: string;
}

export function WorldBuildersLogo({ compact = false, className = "" }: WorldBuildersLogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#2563FF]/40 bg-gradient-to-br from-[#080F20] via-[#0E1A3B] to-[#050507] shadow-[0_0_24px_rgba(37,99,255,0.35)]">
        <svg
          viewBox="0 0 36 36"
          className="h-6 w-6"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="13" stroke="url(#wbOrb)" strokeWidth="1.4" />
          <ellipse cx="18" cy="18" rx="13" ry="5.5" transform="rotate(-24 18 18)" stroke="#00D9FF" strokeOpacity="0.7" strokeWidth="1.1" />
          <path d="M9.5 13L13.5 23.5L18 14.5L22.5 23.5L26.5 13" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="wbOrb" x1="5" y1="5" x2="31" y2="31" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00D9FF" />
              <stop offset="0.55" stopColor="#2563FF" />
              <stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-sm font-bold tracking-[0.22em] text-[var(--wb-text-primary)]">
            WORLD BUILDERS
          </span>
          <span className="font-ui mt-1 text-[9px] uppercase tracking-[0.28em] text-[var(--wb-cyan)]">
            Digital Worlds Agency
          </span>
        </span>
      )}
    </span>
  );
}
