# WORLD BUILDERS — 3D Asset & WebGL Pipeline

## Current WebGL Implementation
- **Cinematic Opening (`src/components/three/CinematicOpening.tsx`)**: Real-time 1,800-particle Fibonacci globe assembly, architectural/UI monuments, and orbital rings.
- **Hero Interactive Globe (`src/components/three/HeroGlobeCanvas.tsx`)**: Custom GLSL atmospheric Fresnel shader, geodesic wireframe, dynamic network arcs, and floating 3D Laptop/Smartphone/Dashboard geometry with procedural CanvasTexture displays (`src/components/three/proceduralScreens.ts`).
- **6-Scene Scroll Journey (`src/components/three/JourneySceneCanvas.tsx`)**: Scroll-synchronized camera choreography across Website Development, E-commerce, Digital Marketing, SEO, Social/Branding, and Digital World Assembly.
- **Device Inspector (`src/components/three/DevicePreview3D.tsx`)**: Interactive Laptop, Tablet, and Smartphone 3D showcase with OrbitControls.

## Upgrading With Production Blender `.glb` / `.gltf` Assets
1. Export custom 3D hardware or product models from Blender using metric scale (`1 unit = 1m`) with Draco/Meshopt compression and KTX2 textures.
2. Upload `.glb` / `.gltf` assets via `/admin` -> **Showreel & Media Library** (stored under `public/uploads/models/`), or commit them to `public/models/`.
3. Keep reduced-motion fallbacks active via `useAgencyStore((s) => s.reducedMotion)` so accessibility preferences are always respected.
