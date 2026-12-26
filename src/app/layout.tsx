import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Playfair_Display,
  Bodoni_Moda,
  Inter,
  Manrope,
  DM_Sans,
} from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getPublicSettings } from "@/lib/db/store";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-cormorant",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-playfair",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-bodoni",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-manrope",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "ABSOLUTE INTERIORS (WB) — Immersive 3D Interior Design & Luxury Furniture",
  description:
    "Discover timeless interiors, exceptional craftsmanship and furniture designed around your lifestyle through our interactive 3D architectural catalogue.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getPublicSettings();

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${playfair.variable} ${bodoni.variable} ${inter.variable} ${manrope.variable} ${dmSans.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#F2EBDD] text-[#222222] selection:bg-[#795238] selection:text-[#F7F1E7]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
