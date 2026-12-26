import manifestJson from "../../../public/models/manifest.json";
import type { CatalogueModelKey, ModelManifestEntry } from "@/types/domain";

export const MODEL_MANIFEST: ModelManifestEntry[] =
  manifestJson.assets as ModelManifestEntry[];

export function getModelManifestEntry(key: CatalogueModelKey): ModelManifestEntry {
  return (
    MODEL_MANIFEST.find((entry) => entry.key === key) ?? MODEL_MANIFEST[0]
  );
}
