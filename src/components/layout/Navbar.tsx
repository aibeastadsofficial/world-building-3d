"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Film,
  Layers,
  Menu,
  Moon,
  Sun,
  UserCheck,
  X,
} from "lucide-react";
import { WorldBuildersLogo } from "@/components/brand/WorldBuildersLogo";
import { useAgencyStore } from "@/store/useAgencyStore";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/showreel", label: "Showreel" },
  { href: "/contact", label: "Contact" },
];

const MEGA_SERVICES = [
  {
    href: "/services/website-development",
    title: "Website Designing & Development",
    desc: "Bespoke 3D, corporate, and full-stack web applications.",
    tag: "01 / WEB",
  },
  {
    href: "/services/ecommerce-development",
    title: "E-commerce Development",
    desc: "Shopify, WooCommerce, and 3D spatial storefronts.",
    tag: "02 / COMMERCE",
  },
  {
    href: "/services/digital-marketing",
    title: "Digital & Performance Marketing",
    desc: "Google Ads, Meta campaigns, and conversion funnels.",
    tag: "03 / GROWTH",
  },
  {
    href: "/services/seo",
    title: "Search Engine Optimization",
    desc: "Technical SEO, local discovery, and semantic visibility.",
    tag: "04 / SEARCH",
  },
  {
    href: "/services/social-media-marketing",
    title: "Social Media Marketing",
    desc: "Reels, editorial calendars, and social storytelling.",
    tag: "05 / SOCIAL",
  },
  {
    href: "/services/branding-creative",
    title: "Branding & Creative Services",
    desc: "Identities, campaign visuals, and promotional motion.",
    tag: "06 / BRAND",
  },
];

export function Navbar() {
  const pathname = usePathname();
  const theme = useAgencyStore((s) => s.theme);
  const toggleTheme = useAgencyStore((s) => s.toggleTheme);
  const megaMenuOpen = useAgencyStore((s) => s.megaMenuOpen);
  const setMegaMenuOpen = useAgencyStore((s) => s.setMegaMenuOpen);
  const setShowreelOpen = useAgencyStore((s) => s.setShowreelOpen);

  useEffect(() => {
    setMegaMenuOpen(false);
  }, [pathname, setMegaMenuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMegaMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setMegaMenuOpen]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
        <nav
          aria-label="Primary Navigation"
          className="mx-auto flex max-w-7xl items-center justify-between rounded-full wb-glass px-4 py-2.5 shadow-[0_8px_40px_rgba(5,5,7,0.38)]"
        >
          <Link href="/" className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] rounded-full">
            <WorldBuildersLogo />
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`font-ui rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition ${
                    active
                      ? "bg-[#2563FF]/20 text-[var(--wb-cyan)] border border-[#2563FF]/40"
                      : "text-[var(--wb-text-secondary)] hover:text-[var(--wb-text-primary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--wb-border)] text-[var(--wb-text-secondary)] hover:border-[#00D9FF]/50 hover:text-[var(--wb-text-primary)] transition"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowreelOpen(true)}
              aria-label="Open Company Showreel"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-3.5 py-1.5 text-xs font-medium text-[var(--wb-text-primary)] hover:border-[#00D9FF]/50 transition"
            >
              <Film className="h-3.5 w-3.5 text-[#00D9FF]" />
              Reel
            </button>

            <Link
              href="/start-project"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563FF] to-[#7C3AED] px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_0_20px_rgba(37,99,255,0.4)] hover:shadow-[0_0_28px_rgba(0,217,255,0.5)] transition"
            >
              Start a Project
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMegaMenuOpen(!megaMenuOpen)}
              aria-expanded={megaMenuOpen}
              aria-label="Toggle Fullscreen Navigation Menu"
              className="flex h-9 items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-3 text-xs font-medium text-[var(--wb-text-primary)] hover:border-[#2563FF]/60 transition"
            >
              {megaMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {megaMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen Agency Navigation"
            className="fixed inset-0 z-40 overflow-y-auto bg-[var(--wb-bg-primary)]/95 backdrop-blur-2xl pt-24 pb-12 px-6"
          >
            <div className="mx-auto max-w-7xl grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-6">
                <p className="wb-kicker">WORLD BUILDERS NAVIGATION</p>
                <div className="flex flex-col space-y-2">
                  {[
                    { href: "/", label: "Home" },
                    { href: "/about", label: "About WORLD BUILDERS" },
                    { href: "/services", label: "All Services" },
                    { href: "/portfolio", label: "3D Portfolio Exhibition" },
                    { href: "/pricing", label: "Pricing & Packages" },
                    { href: "/blog", label: "Blog & Digital Insights" },
                    { href: "/showreel", label: "Company Showreel" },
                    { href: "/start-project", label: "Start Your Project" },
                    { href: "/contact", label: "Contact Us" },
                  ].map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--wb-text-primary)] hover:text-[#00D9FF] transition flex items-center justify-between py-1 border-b border-[var(--wb-border)]"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-5 w-5 opacity-60" />
                    </Link>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-4">
                  <Link
                    href="/client"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--wb-border)] px-4 py-2 text-xs font-medium text-[var(--wb-text-primary)] hover:border-[#00D9FF]"
                  >
                    <UserCheck className="h-4 w-4 text-[#00D9FF]" />
                    Client Portal
                  </Link>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--wb-border)] px-4 py-2 text-xs font-medium text-[var(--wb-text-primary)] hover:border-[#7C3AED]"
                  >
                    <Layers className="h-4 w-4 text-[#7C3AED]" />
                    Admin CRM
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <p className="wb-kicker mb-4">CORE DIGITAL WORLDS & SERVICES</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {MEGA_SERVICES.map((srv) => (
                    <Link
                      key={srv.href}
                      href={srv.href}
                      className="group rounded-2xl wb-card p-5 transition hover:border-[#2563FF]/60 hover:bg-[#2563FF]/10"
                    >
                      <span className="font-mono text-[11px] text-[#00D9FF]">{srv.tag}</span>
                      <h3 className="font-heading mt-2 text-lg font-semibold text-[var(--wb-text-primary)] group-hover:text-[#00D9FF] transition">
                        {srv.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--wb-text-secondary)]">
                        {srv.desc}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
