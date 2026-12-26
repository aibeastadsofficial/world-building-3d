import React from "react";

interface WbLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
  className?: string;
}

export function WbLogo({
  variant = "dark",
  compact = false,
  className = "",
}: WbLogoProps) {
  const strokeMain = variant === "light" ? "#F7F1E7" : "#30241C";
  const accentBlue = variant === "light" ? "#7EA7E8" : "#164B9B";
  const subText = variant === "light" ? "#C9B8A1" : "#777067";

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Architectural Geometric WB Monogram */}
      <svg
        width="38"
        height="38"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="10"
          stroke={strokeMain}
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        {/* Sculptural W */}
        <path
          d="M11 19L18.5 45L26.5 25L34.5 45L41.5 19"
          stroke={strokeMain}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Interlocking Architectural B in Brand Accent Blue */}
        <path
          d="M36 19H46.5C50.2 19 52.8 21.3 52.8 24.7C52.8 27.6 50.8 29.7 48 30.3C51.3 30.9 53.5 33.4 53.5 36.8C53.5 40.7 50.4 43.2 46.2 43.2H36V19Z"
          stroke={accentBlue}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <line
          x1="36"
          y1="30.6"
          x2="47.5"
          y2="30.6"
          stroke={accentBlue}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className="font-editorial text-[1.05rem] sm:text-[1.18rem] tracking-[0.22em] font-medium uppercase"
            style={{ color: strokeMain }}
          >
            ABSOLUTE INTERIORS
          </span>
          <span
            className="mt-1 text-[0.58rem] tracking-[0.32em] uppercase font-medium"
            style={{ color: subText }}
          >
            WB · Architectural Atelier
          </span>
        </span>
      )}
    </span>
  );
}
