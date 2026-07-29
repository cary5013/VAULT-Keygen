import { create } from "zustand";
import { storageGet, storageSet } from "@/lib/storage";
import type { HistoryEntry } from "@/types";

interface HistoryState {
  entries: HistoryEntry[];
  add: (value: string, kind: HistoryEntry["kind"]) => void;
  toggleFavorite: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  hydrate: () => Promise<void>;
}

const MAX_ENTRIES = 300;

export const useHistoryStore = create<HistoryState>((set, get) => ({
  entries: [],

  add: (value, kind) => {
    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      value,
      kind,
      createdAt: Date.now(),
      favorite: false
    };
    const entries = [entry, ...get().entries].slice(0, MAX_ENTRIES);
    set({ entries });
    void storageSet("vault:history", entries);
  },

  toggleFavorite: (id) => {
    const entries = get().entries.map((e) => (e.id === id ? { ...e, favorite: !e.favorite } : e));
    set({ entries });
    void storageSet("vault:history", entries);
  },

  remove: (id) => {
    const entries = get().entries.filter((e) => e.id !== id);
    set({ entries });
    void storageSet("vault:history", entries);
  },

  clear: () => {
    set({ entries: [] });
    void storageSet("vault:history", []);
  },

  hydrate: async () => {
    const entries = await storageGet<HistoryEntry[]>("vault:history");
    set({ entries: entries ?? [] });
  }
}));
