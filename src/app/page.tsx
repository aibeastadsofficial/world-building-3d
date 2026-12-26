import React from "react";
import { getPublicSettings, readSnapshot } from "@/lib/db/store";
import { ImmersiveCatalogueExperience } from "@/components/showcase/ImmersiveCatalogueExperience";
import { HomeEditorialSections } from "@/components/showcase/HomeEditorialSections";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [snapshot, settings] = await Promise.all([
    readSnapshot(),
    getPublicSettings(),
  ]);

  const publishedProducts = snapshot.products.filter((p) => p.isPublished);

  return (
    <>
      <ImmersiveCatalogueExperience
        products={publishedProducts}
        settings={settings}
      />
      <HomeEditorialSections
        products={publishedProducts}
        services={snapshot.services}
        projects={snapshot.projects}
        materials={snapshot.materials}
        settings={settings}
      />
    </>
  );
}
