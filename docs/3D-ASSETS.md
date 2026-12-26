# 3D Asset Pipeline & Blender Replacement Guide — Absolute Interiors (WB)

## Current State (Honest Asset Transparency)
Production Blender-sculpted `.glb` models were not present in the workspace when the site was generated. To ensure the interactive 3D catalogue, material switcher, and diorama animations function cleanly with realistic PBR shading, the application uses **clearly identified procedural Three.js / React Three Fiber models** (`isTemporaryProcedural: true` in `public/models/manifest.json`) paired with procedural canvas PBR maps (wood grain, woven tweed, leather grain, cane webbing, and ivory paper).

## How to Replace With Production Blender GLB Assets
1. **Model in Blender (4.x+)**:
   - Use real-world metric scale (`1 Blender unit = 1 meter`, centered at `X=0, Z=0`, resting on `Y=0`).
   - Apply transforms (`Ctrl+A -> All Transforms`), clean topology, and bake Ambient Occlusion + Normal maps for stitching, cane weave, and wood grain.
   - Name interactive sub-meshes clearly (e.g., `Door_Left`, `Door_Right`, `Drawer_Top`, `Upholstery_Main`, `Frame_Wood`) so runtime material swaps and hinge animations attach automatically.
2. **Optimize & Compress**:
   - Export as **glTF Binary (`.glb`)** with **Draco** or **Meshopt** mesh compression.
   - Convert high-res textures to **KTX2 (BasisU)** using `gltf-transform ktx2` or `toktx`.
3. **Register in Manifest or Admin Dashboard**:
   - Place the `.glb` file in `public/models/` (matching `glbPath` in `public/models/manifest.json`) or upload via `/admin`.
   - Set `"isTemporaryProcedural": false` in `public/models/manifest.json` (and in `src/lib/models/manifest.ts`).
   - The `FurnitureModelRenderer` automatically loads the `.glb` when present and falls back gracefully if missing.
