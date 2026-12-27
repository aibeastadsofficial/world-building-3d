import type { Metadata } from "next";
import {
  Space_Grotesk,
  Manrope,
  Inter,
  Syne,
  Geist,
  Geist_Mono,
} from "next/font/google";
import "./globals.css";
import { AgencyProviders } from "@/components/providers/AgencyProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ShowreelModal } from "@/components/showreel/ShowreelModal";
import { CookieConsentBanner } from "@/components/ui/CookieConsentBanner";
import { getPublicSettings, readSnapshot } from "@/lib/db/store";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-syne",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${settings.companyName} — ${settings.primaryTagline}`,
      template: `%s | ${settings.companyName}`,
    },
    description: settings.brandDescription,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: settings.companyName,
      title: `${settings.companyName} — ${settings.primaryTagline}`,
      description: settings.brandDescription,
      url: siteUrl,
    },
    verification: settings.gscVerification
      ? { google: settings.gscVerification }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, db] = await Promise.all([getPublicSettings(), readSnapshot()]);
  const activeShowreel =
    db.showreelVideos.find((v) => v.isActive) || db.showreelVideos[0];

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.companyName,
    url: siteUrl,
    description: settings.brandDescription,
    email: settings.contactEmail || undefined,
    telephone: settings.contactPhone || undefined,
    sameAs: [
      settings.instagramUrl,
      settings.linkedinUrl,
      settings.xUrl,
      settings.youtubeUrl,
    ].filter(Boolean),
  };

  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${spaceGrotesk.variable} ${manrope.variable} ${inter.variable} ${syne.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <AgencyProviders>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer settings={settings} />
          {activeShowreel && <ShowreelModal showreel={activeShowreel} />}
          <CookieConsentBanner
            gaMeasurementId={settings.gaMeasurementId}
            metaPixelId={settings.metaPixelId}
          />
        </AgencyProviders>
      </body>
    </html>
  );
}
