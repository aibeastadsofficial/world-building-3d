"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useAgencyStore } from "@/store/useAgencyStore";

interface MagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}

export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  className = "",
  type = "button",
  disabled = false,
}: MagneticButtonProps) {
  const reducedMotion = useAgencyStore((s) => s.reducedMotion);
  const ref = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    setOffset({ x, y });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  const baseStyles =
    "font-ui inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]";

  const variantStyles = {
    primary:
      "bg-gradient-to-r from-[#2563FF] via-[#3B82F6] to-[#7C3AED] text-white shadow-[0_0_28px_rgba(37,99,255,0.42)] hover:shadow-[0_0_38px_rgba(0,217,255,0.55)]",
    secondary:
      "wb-glass text-[var(--wb-text-primary)] hover:border-[#00D9FF]/60 hover:bg-[#2563FF]/15",
    ghost:
      "border border-[var(--wb-border)] text-[var(--wb-text-secondary)] hover:text-[var(--wb-text-primary)] hover:border-[#2563FF]/50",
  }[variant];

  const style: React.CSSProperties = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
  };

  if (href) {
    return (
      <Link
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        onMouseMove={handleMouseMove}
        onMouseLeave={reset}
        style={style}
        className={`${baseStyles} ${variantStyles} ${className}`}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      style={style}
      className={`${baseStyles} ${variantStyles} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
    >
      {children}
    </button>
  );
}
