import React from "react";
import { readSnapshot } from "@/lib/db/store";
import { CollectionsClient } from "@/components/collections/CollectionsClient";

export const dynamic = "force-dynamic";

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; saved?: string; product?: string }>;
}) {
  const [snapshot, params] = await Promise.all([readSnapshot(), searchParams]);
  const published = snapshot.products.filter((p) => p.isPublished);

  return (
    <CollectionsClient
      products={published}
      categories={snapshot.categories}
      materials={snapshot.materials}
      initialCategory={params.category || "all"}
      initialSavedOnly={params.saved === "1"}
      initialProductSlug={params.product}
    />
  );
}
