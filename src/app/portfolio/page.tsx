import type { Metadata } from "next";
import { readSnapshot } from "@/lib/db/store";
import { Portfolio3DShowcase } from "@/components/home/Portfolio3DShowcase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio Exhibition",
  description:
    "Explore WORLD BUILDERS interactive 3D portfolio exhibition across Real Estate, Jewellery, Fashion, Hospitals, AI, E-commerce, and Corporate brands.",
};

export default async function PortfolioPage() {
  const db = await readSnapshot();
  const items = db.portfolioItems.filter((p) => p.isPublished);

  return (
    <div className="pt-20">
      <Portfolio3DShowcase items={items} showAllCategories />
    </div>
  );
}
