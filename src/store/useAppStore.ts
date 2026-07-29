import { create } from "zustand";
import { storageGet, storageSet } from "@/lib/storage";
import { DEFAULT_ACCENT_ID } from "@/lib/accent";
import type { AppStats, ThemeName } from "@/types";

export type Route =
  | "dashboard" | "password" | "passphrase" | "username" | "apikeys" | "encoding"
  | "hash" | "qrcode" | "strength" | "leakcheck" | "clipboard" | "notes" | "vault"
  | "random" | "filehash" | "policy" | "updates" | "settings";

interface AppState {
  route: Route;
  theme: ThemeName;
  accentId: string;
  commandPaletteOpen: boolean;
  stats: AppStats;
  setRoute: (r: Route) => void;
  setTheme: (t: ThemeName) => void;
  setAccent: (id: string) => void;
  toggleCommandPalette: (open?: boolean) => void;
  incrementPasswords: (n?: number) => void;
  incrementCodes: (n?: number) => void;
  hydrate: () => Promise<void>;
}

const DEFAULT_STATS: AppStats = { passwordsGenerated: 0, codesGenerated: 0, lastUpdateCheck: null };

export const useAppStore = create<AppState>((set, get) => ({
  route: "dashboard",
  theme: "black-edition",
  accentId: DEFAULT_ACCENT_ID,
  commandPaletteOpen: false,
  stats: DEFAULT_STATS,

  setRoute: (r) => set({ route: r }),
  setTheme: (t) => {
    set({ theme: t });
    void storageSet("vault:theme", t);
  },
  setAccent: (id) => {
    set({ accentId: id });
    void storageSet("vault:accent", id);
  },
  toggleCommandPalette: (open) => set((s) => ({ commandPaletteOpen: open ?? !s.commandPaletteOpen })),

  incrementPasswords: (n = 1) => {
    const stats = { ...get().stats, passwordsGenerated: get().stats.passwordsGenerated + n };
    set({ stats });
    void storageSet("vault:stats", stats);
  },
  incrementCodes: (n = 1) => {
    const stats = { ...get().stats, codesGenerated: get().stats.codesGenerated + n };
    set({ stats });
    void storageSet("vault:stats", stats);
  },

  hydrate: async () => {
    const theme = await storageGet<ThemeName>("vault:theme");
    const accentId = await storageGet<string>("vault:accent");
    const stats = await storageGet<AppStats>("vault:stats");
    set({
      theme: theme ?? "black-edition",
      accentId: accentId ?? DEFAULT_ACCENT_ID,
      stats: stats ?? DEFAULT_STATS
    });
  }
}));
