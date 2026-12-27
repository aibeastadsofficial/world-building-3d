"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, PlayCircle } from "lucide-react";
import type { WebsiteSettings } from "@/types/domain";
import { WorldBuildersLogo } from "@/components/brand/WorldBuildersLogo";
import { useAgencyStore } from "@/store/useAgencyStore";

export function Footer({ settings }: { settings: WebsiteSettings }) {
  const setIntroOpen = useAgencyStore((s) => s.setIntroOpen);
  const setShowreelOpen = useAgencyStore((s) => s.setShowreelOpen);

  const socialLinks = [
    { label: "Instagram", href: settings.instagramUrl },
    { label: "LinkedIn", href: settings.linkedinUrl },
    { label: "X / Twitter", href: settings.xUrl },
    { label: "YouTube", href: settings.youtubeUrl },
  ].filter((s) => Boolean(s.href && s.href.trim()));

  return (
    <footer className="border-t border-[var(--wb-border)] bg-[var(--wb-bg-primary)] pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <WorldBuildersLogo />
            <p className="font-heading text-lg font-medium text-[var(--wb-text-primary)]">
              {settings.primaryTagline}
            </p>
            <p className="text-sm leading-relaxed text-[var(--wb-text-secondary)]">
              {settings.brandDescription}
            </p>
            <p className="font-mono text-xs tracking-widest uppercase text-[var(--wb-cyan)]">
              {settings.secondaryTagline}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIntroOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-3.5 py-1.5 text-xs text-[var(--wb-text-secondary)] hover:text-[var(--wb-text-primary)] hover:border-[#00D9FF]/50 transition"
              >
                <PlayCircle className="h-3.5 w-3.5 text-[#00D9FF]" />
                Replay 3D Intro
              </button>
              <button
                type="button"
                onClick={() => setShowreelOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-3.5 py-1.5 text-xs text-[var(--wb-text-secondary)] hover:text-[var(--wb-text-primary)] hover:border-[#7C3AED]/50 transition"
              >
                Watch Showreel
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-ui text-xs font-semibold uppercase tracking-[0.2em] text-[var(--wb-text-primary)]">
              Services
            </h3>
            <ul className="space-y-2 text-sm text-[var(--wb-text-secondary)]">
              <li><Link href="/services/website-development" className="hover:text-[#00D9FF] transition">Website Development</Link></li>
              <li><Link href="/services/ecommerce-development" className="hover:text-[#00D9FF] transition">E-commerce Solutions</Link></li>
              <li><Link href="/services/digital-marketing" className="hover:text-[#00D9FF] transition">Digital Marketing</Link></li>
              <li><Link href="/services/seo" className="hover:text-[#00D9FF] transition">Search Engine Optimization</Link></li>
              <li><Link href="/services/social-media-marketing" className="hover:text-[#00D9FF] transition">Social Media Marketing</Link></li>
              <li><Link href="/services/branding-creative" className="hover:text-[#00D9FF] transition">Branding & Creative</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-ui text-xs font-semibold uppercase tracking-[0.2em] text-[var(--wb-text-primary)]">
              Explore & Portals
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-[var(--wb-text-secondary)]">
              <li><Link href="/about" className="hover:text-[#00D9FF] transition">About Us</Link></li>
              <li><Link href="/portfolio" className="hover:text-[#00D9FF] transition">Portfolio</Link></li>
              <li><Link href="/pricing" className="hover:text-[#00D9FF] transition">Pricing</Link></li>
              <li><Link href="/blog" className="hover:text-[#00D9FF] transition">Insights Blog</Link></li>
              <li><Link href="/showreel" className="hover:text-[#00D9FF] transition">Showreel</Link></li>
              <li><Link href="/start-project" className="hover:text-[#00D9FF] transition">Start Project</Link></li>
              <li><Link href="/client" className="hover:text-[#00D9FF] transition">Client Portal</Link></li>
              <li><Link href="/admin" className="hover:text-[#00D9FF] transition">Admin CRM</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-ui text-xs font-semibold uppercase tracking-[0.2em] text-[var(--wb-text-primary)]">
              Direct Studio Contact
            </h3>
            <div className="space-y-2 text-sm text-[var(--wb-text-secondary)]">
              {settings.contactEmail && (
                <p>
                  Email:{" "}
                  <a href={`mailto:${settings.contactEmail}`} className="text-[var(--wb-text-primary)] hover:text-[#00D9FF]">
                    {settings.contactEmail}
                  </a>
                </p>
              )}
              {settings.contactPhone && <p>Phone: {settings.contactPhone}</p>}
              {settings.officeAddress && <p>{settings.officeAddress}</p>}
              {socialLinks.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {socialLinks.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--wb-border)] px-3 py-1 text-xs hover:border-[#00D9FF]"
                    >
                      {s.label}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div className="pt-2">
              <Link
                href="/start-project"
                className="inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition"
              >
                Launch Your Project
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--wb-border)] pt-6 text-xs text-[var(--wb-text-secondary)] sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.companyName}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-[var(--wb-text-primary)]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[var(--wb-text-primary)]">Terms & Conditions</Link>
            <Link href="/contact" className="hover:text-[var(--wb-text-primary)]">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
