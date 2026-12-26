import React from "react";
import Link from "next/link";
import { WbLogo } from "@/components/brand/WbLogo";
import { buildWhatsAppHref } from "@/lib/notifications";
import type { SiteSettings } from "@/types/domain";

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const whatsappHref = settings.whatsappNumber
    ? buildWhatsAppHref(
        settings.whatsappNumber,
        "Hello Absolute Interiors, I would like to discuss an interior design or bespoke furniture project."
      )
    : null;

  const hasSocials =
    Boolean(settings.instagramUrl) ||
    Boolean(settings.facebookUrl) ||
    Boolean(settings.pinterestUrl);

  return (
    <footer className="bg-[#30241C] text-[#F7F1E7] border-t border-[#795238]/40">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-[#C9B8A1]/20">
          <div className="lg:col-span-4 space-y-5">
            <WbLogo variant="light" />
            <p className="text-sm leading-relaxed text-[#C9B8A1] max-w-sm">
              {settings.aboutIntro}
            </p>
            <p className="text-xs tracking-[0.18em] uppercase text-[#A79A88]">
              {settings.studioAddress}
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[0.7rem] tracking-[0.22em] uppercase text-[#A79A88]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E8DFD1]">
              <li><Link href="/" className="hover:text-white transition">Home</Link></li>
              <li><Link href="/about" className="hover:text-white transition">About Studio</Link></li>
              <li><Link href="/collections" className="hover:text-white transition">Collections</Link></li>
              <li><Link href="/services" className="hover:text-white transition">Interior Designs</Link></li>
              <li><Link href="/projects" className="hover:text-white transition">Projects</Link></li>
              <li><Link href="/materials" className="hover:text-white transition">Materials Library</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Book Consultation</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[0.7rem] tracking-[0.22em] uppercase text-[#A79A88]">
              Furniture Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E8DFD1]">
              <li><Link href="/collections?category=sofas" className="hover:text-white transition">Modular &amp; Leather Sofas</Link></li>
              <li><Link href="/collections?category=accent-chairs" className="hover:text-white transition">Accent Chairs</Link></li>
              <li><Link href="/collections?category=lounge-chairs" className="hover:text-white transition">Sculptural Lounge Chairs</Link></li>
              <li><Link href="/collections?category=sideboards" className="hover:text-white transition">Walnut &amp; Cane Sideboards</Link></li>
              <li><Link href="/collections?category=dining-tables" className="hover:text-white transition">Dining &amp; Coffee Tables</Link></li>
              <li><Link href="/collections?category=lighting" className="hover:text-white transition">Architectural Lighting</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[0.7rem] tracking-[0.22em] uppercase text-[#A79A88]">
              Interior Services &amp; Concierge
            </h3>
            <ul className="space-y-2 text-sm text-[#E8DFD1]">
              <li><Link href="/services/residential-interior-design" className="hover:text-white transition">Residential Interior Design</Link></li>
              <li><Link href="/services/luxury-living-room-design" className="hover:text-white transition">Luxury Living Room Design</Link></li>
              <li><Link href="/services/modular-kitchen-design" className="hover:text-white transition">Modular Kitchen Design</Link></li>
              <li><Link href="/services/turnkey-interior-solutions" className="hover:text-white transition">Turnkey Interior Solutions</Link></li>
            </ul>

            <div className="pt-3 space-y-1.5 text-sm text-[#C9B8A1]">
              {settings.contactEmail && (
                <p>
                  Email:{" "}
                  <a href={`mailto:${settings.contactEmail}`} className="text-[#F7F1E7] underline underline-offset-4">
                    {settings.contactEmail}
                  </a>
                </p>
              )}
              {settings.contactPhone && (
                <p>
                  Phone:{" "}
                  <a href={`tel:${settings.contactPhone}`} className="text-[#F7F1E7]">
                    {settings.contactPhone}
                  </a>
                </p>
              )}
              {whatsappHref && (
                <p>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#F7F1E7] underline underline-offset-4"
                  >
                    WhatsApp Concierge
                  </a>
                </p>
              )}
              {!settings.contactEmail && !settings.contactPhone && !whatsappHref && (
                <p className="text-xs text-[#A79A88]">
                  Configure verified studio email, phone &amp; WhatsApp in the Admin Dashboard or via the Consultation Booking page.
                </p>
              )}
              {hasSocials && (
                <div className="flex flex-wrap gap-4 pt-2 text-xs uppercase tracking-[0.18em] text-[#F7F1E7]">
                  {settings.instagramUrl && (
                    <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#C9B8A1]">
                      Instagram
                    </a>
                  )}
                  {settings.facebookUrl && (
                    <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#C9B8A1]">
                      Facebook
                    </a>
                  )}
                  {settings.pinterestUrl && (
                    <a href={settings.pinterestUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#C9B8A1]">
                      Pinterest
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A79A88]">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-[#F7F1E7] transition">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#F7F1E7] transition">
              Terms and Conditions
            </Link>
            <Link href="/admin" className="hover:text-[#F7F1E7] transition">
              Studio Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
