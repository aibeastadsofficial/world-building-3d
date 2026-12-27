"use client";

import { create } from "zustand";

export type ThemeMode = "dark" | "light";

interface AgencyUiState {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  introOpen: boolean;
  setIntroOpen: (open: boolean) => void;
  showreelOpen: boolean;
  setShowreelOpen: (open: boolean) => void;
  megaMenuOpen: boolean;
  setMegaMenuOpen: (open: boolean) => void;
  reducedMotion: boolean;
  setReducedMotion: (val: boolean) => void;
}

export const useAgencyStore = create<AgencyUiState>((set) => ({
  theme: "dark",
  setTheme: (theme) => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = theme;
      try {
        localStorage.setItem("wb_theme", theme);
      } catch {}
    }
    set({ theme });
  },
  toggleTheme: () =>
    set((s) => {
      const next: ThemeMode = s.theme === "dark" ? "light" : "dark";
      if (typeof document !== "undefined") {
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem("wb_theme", next);
        } catch {}
      }
      return { theme: next };
    }),
  introOpen: false,
  setIntroOpen: (introOpen) => set({ introOpen }),
  showreelOpen: false,
  setShowreelOpen: (showreelOpen) => set({ showreelOpen }),
  megaMenuOpen: false,
  setMegaMenuOpen: (megaMenuOpen) => set({ megaMenuOpen }),
  reducedMotion: false,
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
}));
