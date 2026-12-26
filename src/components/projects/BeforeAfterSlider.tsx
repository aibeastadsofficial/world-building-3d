"use client";

import React, { useState } from "react";

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  title: string;
}

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  title,
}: BeforeAfterSliderProps) {
  const [pos, setPos] = useState(52);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#A79A88]/40 bg-[#E8DFD1] select-none">
        <img
          src={afterUrl}
          alt={`${title} after interior transformation`}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <img
            src={beforeUrl}
            alt={`${title} before transformation`}
            className="w-full h-full object-cover"
          />
        </div>
        <div
          className="absolute top-0 bottom-0 w-[2px] bg-[#F7F1E7] shadow-lg"
          style={{ left: `${pos}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#30241C] text-[#F7F1E7] border-2 border-[#F7F1E7] flex items-center justify-center text-[10px] font-medium shadow">
            ↔
          </div>
        </div>
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#30241C]/80 text-[#F7F1E7] text-[10px] tracking-[0.16em] uppercase">
          Before
        </span>
        <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#F7F1E7]/90 text-[#30241C] text-[10px] tracking-[0.16em] uppercase">
          After
        </span>
      </div>
      <input
        type="range"
        min={5}
        max={95}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Before and after comparison slider"
        className="w-full accent-[#795238]"
      />
    </div>
  );
}
