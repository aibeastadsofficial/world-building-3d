"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, X, ArrowUpRight } from "lucide-react";
import { WbLogo } from "@/components/brand/WbLogo";
import { useShowcaseStore } from "@/store/useShowcaseStore";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/collections", label: "Collections" },
  { href: "/services", label: "Interior Designs" },
  { href: "/projects", label: "Projects" },
  { href: "/materials", label: "Materials" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const favouriteIds = useShowcaseStore((s) => s.favouriteIds);
  const setFavouriteIds = useShowcaseStore((s) => s.setFavouriteIds);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36 || pathname !== "/");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    fetch("/api/favourites")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.ids)) {
          setFavouriteIds(data.ids);
        }
      })
      .catch(() => {});
  }, [setFavouriteIds]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isAdmin = pathname.startsWith("/admin");
  if (isAdmin) return null;

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
          scrolled
            ? "bg-[#F7F1E7]/90 backdrop-blur-md border-b border-[#A79A88]/30 shadow-[0_6px_30px_rgba(48,36,28,0.06)] py-3"
            : "bg-gradient-to-b from-[#F2EBDD]/80 via-[#F2EBDD]/35 to-transparent py-5"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
          <Link href="/" aria-label="Absolute Interiors Home" className="shrink-0">
            <WbLogo variant="dark" />
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-7"
          >
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative text-[0.8rem] tracking-[0.12em] uppercase transition-colors duration-200 ${
                    active
                      ? "text-[#30241C] font-medium"
                      : "text-[#777067] hover:text-[#222222]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute -bottom-1.5 left-0 right-0 h-[1.5px] bg-[#164B9B]" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/collections?saved=1"
              aria-label="Saved Favourites"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#A79A88]/40 text-xs text-[#30241C] hover:bg-[#E8DFD1] transition"
            >
              <Heart className="w-3.5 h-3.5 text-[#795238]" />
              <span>{favouriteIds.length}</span>
            </Link>

            <Link
              href="/contact#booking"
              className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.14em] uppercase hover:bg-[#795238] transition-colors"
            >
              Book a Consultation
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open Navigation Menu"
              className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#A79A88]/50 bg-[#F7F1E7]/80 text-[#30241C] hover:bg-[#E8DFD1] transition"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Animated Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-[#30241C] text-[#F7F1E7] flex flex-col justify-between p-6 sm:p-10"
          >
            <div className="flex items-center justify-between">
              <WbLogo variant="light" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close Navigation Menu"
                className="w-11 h-11 rounded-full border border-[#C9B8A1]/40 flex items-center justify-center hover:bg-[#795238] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-4 my-auto">
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * idx, duration: 0.3 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-baseline justify-between py-2 border-b border-[#C9B8A1]/15 font-editorial text-3xl sm:text-4xl tracking-wide hover:text-[#C9B8A1] transition"
                  >
                    <span>{item.label}</span>
                    <span className="text-xs tracking-[0.25em] text-[#A79A88]">
                      0{idx + 1}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-[#C9B8A1]/20">
              <Link
                href="/contact#booking"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#F7F1E7] text-[#30241C] text-xs tracking-[0.16em] uppercase font-medium"
              >
                Book a Consultation
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/collections"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-full border border-[#C9B8A1]/40 text-[#F7F1E7] text-xs tracking-[0.16em] uppercase"
              >
                Explore 3D Collection
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Mobile Consultation Pill */}
      <div className="md:hidden fixed bottom-4 right-4 z-30">
        <Link
          href="/contact#booking"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.14em] uppercase shadow-xl border border-[#C9B8A1]/30"
        >
          Book Consultation
        </Link>
      </div>
    </>
  );
}
