import { create } from "zustand";

export interface AscentState {
  // Scroll and camera interpolation
  scrollProgress: number;
  targetProgress: number;
  activeSection: string;

  // CMS item counts for procedural object instancing
  counts: {
    services: number;
    projects: number;
    team: number;
    packages: number;
  };

  // Cursor parallax
  mouse: { x: number; y: number };

  // Environment & device capability
  isMobile: boolean;
  prefersReducedMotion: boolean;
  isSubpage: boolean;
  isTabVisible: boolean;
  webGlSupported: boolean;

  // Actions
  setScrollProgress: (progress: number) => void;
  setTargetProgress: (progress: number) => void;
  setActiveSection: (id: string) => void;
  setCounts: (counts: Partial<AscentState["counts"]>) => void;
  setMouse: (x: number, y: number) => void;
  setDeviceState: (state: {
    isMobile?: boolean;
    prefersReducedMotion?: boolean;
    isSubpage?: boolean;
    isTabVisible?: boolean;
    webGlSupported?: boolean;
  }) => void;
}

export const useAscentStore = create<AscentState>((set) => ({
  scrollProgress: 0,
  targetProgress: 0,
  activeSection: "hero",

  counts: {
    services: 6,
    projects: 3,
    team: 4,
    packages: 3,
  },

  mouse: { x: 0, y: 0 },

  isMobile: false,
  prefersReducedMotion: false,
  isSubpage: false,
  isTabVisible: true,
  webGlSupported: true,

  setScrollProgress: (progress) => set({ scrollProgress: progress }),
  setTargetProgress: (progress) => set({ targetProgress: progress }),
  setActiveSection: (id) => set({ activeSection: id }),
  setCounts: (newCounts) =>
    set((state) => ({ counts: { ...state.counts, ...newCounts } })),
  setMouse: (x, y) => set({ mouse: { x, y } }),
  setDeviceState: (newState) => set((state) => ({ ...state, ...newState })),
}));

