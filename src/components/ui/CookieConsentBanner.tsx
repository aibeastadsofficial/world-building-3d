"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { ShieldCheck, X } from "lucide-react";

interface CookieConsentBannerProps {
  gaMeasurementId?: string;
  metaPixelId?: string;
}

export function CookieConsentBanner({ gaMeasurementId, metaPixelId }: CookieConsentBannerProps) {
  const [consent, setConsent] = useState<"accepted" | "essential" | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("wb_cookie_consent");
      if (saved === "accepted" || saved === "essential") {
        setConsent(saved);
        setVisible(false);
      } else {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const choose = (choice: "accepted" | "essential") => {
    try {
      localStorage.setItem("wb_cookie_consent", choice);
    } catch {}
    setConsent(choice);
    setVisible(false);
  };

  return (
    <>
      {consent === "accepted" && gaMeasurementId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`}
            strategy="afterInteractive"
          />
          <Script id="wb-ga-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaMeasurementId}');`}
          </Script>
        </>
      )}

      {consent === "accepted" && metaPixelId && (
        <Script id="wb-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`}
        </Script>
      )}

      {visible && (
        <div
          role="dialog"
          aria-label="Cookie and Privacy Consent"
          className="fixed bottom-4 right-4 z-[85] max-w-md rounded-2xl wb-glass p-5 shadow-2xl border border-[#2563FF]/30"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-[var(--wb-cyan)]">
              <ShieldCheck className="h-4 w-4" />
              Privacy & Analytics Consent
            </div>
            <button
              type="button"
              onClick={() => choose("essential")}
              aria-label="Dismiss cookie notice"
              className="text-[var(--wb-text-secondary)] hover:text-[var(--wb-text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--wb-text-secondary)]">
            WORLD BUILDERS uses essential session storage for interface preferences and portal authentication. Optional analytics or marketing tags only load if you accept. See our{" "}
            <Link href="/privacy-policy" className="text-[var(--wb-cyan)] underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => choose("accepted")}
              className="rounded-full bg-[#2563FF] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8] transition"
            >
              Accept Analytics
            </button>
            <button
              type="button"
              onClick={() => choose("essential")}
              className="rounded-full border border-[var(--wb-border)] px-4 py-1.5 text-xs font-medium text-[var(--wb-text-primary)] hover:border-[#2563FF]/50 transition"
            >
              Essential Only
            </button>
          </div>
        </div>
      )}
    </>
  );
}
