import React from "react";
import { readSnapshot } from "@/lib/db/store";
import { MaterialsLibraryClient } from "@/components/materials/MaterialsLibraryClient";

export const dynamic = "force-dynamic";

export default async function MaterialsPage() {
  const snapshot = await readSnapshot();
  return <MaterialsLibraryClient materials={snapshot.materials} />;
}
