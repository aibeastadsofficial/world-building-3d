import { create } from "zustand";
import type { CatalogueModelKey, ProductItem } from "@/types/domain";

export type CatalogueStage =
  | "hero-closed"
  | "chapter-1"
  | "chapter-2"
  | "chapter-3"
  | "chapter-4"
  | "chapter-5"
  | "closing";

interface ShowcaseState {
  // Loading & Performance
  assetsReady: boolean;
  loadingProgress: number;
  introDismissed: boolean;
  lightweightMode: boolean;
  webglSupported: boolean;

  // Scroll & Catalogue Progression (0..1 across the 3D showcase container)
  scrollProgress: number;
  activeChapterIndex: number; // 0 = hero, 1..5 = products, 6 = closing
  inspectMode: boolean; // unlocks 360 OrbitControls on active model
  zoomOffset: number; // -1..1 manual zoom control
  rotationOffset: number; // manual rotation nudge in radians
  resetCameraNonce: number;

  // Live Material & Interaction State
  upholsteryColorByProduct: Record<string, string>;
  materialSlugByProduct: Record<string, string>;
  sideboardDoorsOpen: boolean;
  showDimensions: boolean;
  showSpecsDrawer: boolean;
  fullscreen3D: boolean;

  // Modals & User State
  quotationProduct: ProductItem | null;
  viewerModalProduct: ProductItem | null;
  favouriteIds: string[];

  // Actions
  setAssetsReady: (ready: boolean) => void;
  setLoadingProgress: (progress: number) => void;
  dismissIntro: () => void;
  setLightweightMode: (enabled: boolean) => void;
  setWebglSupported: (supported: boolean) => void;
  setScrollProgress: (progress: number) => void;
  setActiveChapterIndex: (idx: number) => void;
  setInspectMode: (inspect: boolean) => void;
  adjustZoom: (delta: number) => void;
  adjustRotation: (delta: number) => void;
  triggerCameraReset: () => void;
  setProductVariant: (modelKey: CatalogueModelKey | string, colorHex: string, materialSlug: string) => void;
  setGlobalMaterialPreview: (materialSlug: string, hexColor: string) => void;
  toggleSideboardDoors: () => void;
  toggleDimensions: () => void;
  setShowSpecsDrawer: (open: boolean) => void;
  setFullscreen3D: (open: boolean) => void;
  openQuotationModal: (product: ProductItem | null) => void;
  openViewerModal: (product: ProductItem | null) => void;
  setFavouriteIds: (ids: string[]) => void;
}

export const useShowcaseStore = create<ShowcaseState>((set) => ({
  assetsReady: false,
  loadingProgress: 0,
  introDismissed: false,
  lightweightMode: false,
  webglSupported: true,

  scrollProgress: 0,
  activeChapterIndex: 0,
  inspectMode: false,
  zoomOffset: 0,
  rotationOffset: 0,
  resetCameraNonce: 0,

  upholsteryColorByProduct: {
    "accent-chair": "#DDD2C1",
    "living-room": "#E8DFD1",
    "walnut-sideboard": "#795238",
    "olive-sectional": "#62634B",
    "lounge-chair": "#EFE7DA",
  },
  materialSlugByProduct: {
    "accent-chair": "tweed-ivory",
    "living-room": "linen-ivory",
    "walnut-sideboard": "natural-walnut",
    "olive-sectional": "olive-leather",
    "lounge-chair": "linen-ivory",
  },
  sideboardDoorsOpen: false,
  showDimensions: false,
  showSpecsDrawer: false,
  fullscreen3D: false,

  quotationProduct: null,
  viewerModalProduct: null,
  favouriteIds: [],

  setAssetsReady: (assetsReady) => set({ assetsReady }),
  setLoadingProgress: (loadingProgress) => set({ loadingProgress }),
  dismissIntro: () => set({ introDismissed: true }),
  setLightweightMode: (lightweightMode) => set({ lightweightMode, introDismissed: true }),
  setWebglSupported: (webglSupported) => set({ webglSupported }),
  setScrollProgress: (scrollProgress) => {
    const clamped = Math.max(0, Math.min(1, scrollProgress));
    let idx = 0;
    if (clamped < 0.11) idx = 0;
    else if (clamped < 0.26) idx = 1;
    else if (clamped < 0.42) idx = 2;
    else if (clamped < 0.58) idx = 3;
    else if (clamped < 0.74) idx = 4;
    else if (clamped < 0.89) idx = 5;
    else idx = 6;
    set({ scrollProgress: clamped, activeChapterIndex: idx });
  },
  setActiveChapterIndex: (idx) => set({ activeChapterIndex: idx }),
  setInspectMode: (inspectMode) => set({ inspectMode }),
  adjustZoom: (delta) =>
    set((s) => ({
      zoomOffset: Math.max(-0.55, Math.min(0.75, s.zoomOffset + delta)),
    })),
  adjustRotation: (delta) =>
    set((s) => ({ rotationOffset: s.rotationOffset + delta })),
  triggerCameraReset: () =>
    set((s) => ({
      zoomOffset: 0,
      rotationOffset: 0,
      inspectMode: false,
      resetCameraNonce: s.resetCameraNonce + 1,
    })),
  setProductVariant: (modelKey, colorHex, materialSlug) =>
    set((s) => ({
      upholsteryColorByProduct: {
        ...s.upholsteryColorByProduct,
        [modelKey]: colorHex,
      },
      materialSlugByProduct: {
        ...s.materialSlugByProduct,
        [modelKey]: materialSlug,
      },
    })),
  setGlobalMaterialPreview: (materialSlug, hexColor) =>
    set((s) => {
      const nextColors = { ...s.upholsteryColorByProduct };
      const nextMats = { ...s.materialSlugByProduct };
      const woodSlugs = ["natural-walnut", "oak-wood", "matte-metal", "decorative-laminate"];
      const leatherOrFabric = ["olive-leather", "terracotta-velvet", "tweed-ivory", "linen-ivory"];
      if (woodSlugs.includes(materialSlug)) {
        nextColors["walnut-sideboard"] = hexColor;
        nextMats["walnut-sideboard"] = materialSlug;
      } else if (leatherOrFabric.includes(materialSlug)) {
        nextColors["accent-chair"] = hexColor;
        nextMats["accent-chair"] = materialSlug;
        nextColors["olive-sectional"] = hexColor;
        nextMats["olive-sectional"] = materialSlug;
        nextColors["lounge-chair"] = hexColor;
        nextMats["lounge-chair"] = materialSlug;
        nextColors["living-room"] = hexColor;
        nextMats["living-room"] = materialSlug;
      }
      return {
        upholsteryColorByProduct: nextColors,
        materialSlugByProduct: nextMats,
      };
    }),
  toggleSideboardDoors: () =>
    set((s) => ({ sideboardDoorsOpen: !s.sideboardDoorsOpen })),
  toggleDimensions: () =>
    set((s) => ({ showDimensions: !s.showDimensions })),
  setShowSpecsDrawer: (showSpecsDrawer) => set({ showSpecsDrawer }),
  setFullscreen3D: (fullscreen3D) => set({ fullscreen3D }),
  openQuotationModal: (quotationProduct) => set({ quotationProduct }),
  openViewerModal: (viewerModalProduct) => set({ viewerModalProduct }),
  setFavouriteIds: (favouriteIds) => set({ favouriteIds }),
}));
