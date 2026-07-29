import { create } from "zustand";
import { storageGet, storageSet } from "@/lib/storage";
import { encryptData, decryptData } from "@/lib/vault/vaultCrypto";
import type { VaultItem, ClipboardEntry } from "@/types";

interface VaultState {
  isUnlocked: boolean;
  masterPassword: string | null;
  hasMasterPassword: boolean;
  items: VaultItem[];
  clipboardHistory: ClipboardEntry[];

  setupMasterPassword: (password: string) => Promise<void>;
  unlock: (password: string) => Promise<boolean>;
  lock: () => void;

  addItem: (title: string, type: VaultItem["type"], content: string, tags?: string[]) => Promise<void>;
  decryptItem: (item: VaultItem) => Promise<string>;
  removeItem: (id: string) => Promise<void>;

  pushClipboard: (value: string, ttlSeconds: number | null) => void;
  clearClipboard: () => void;
  resetVault: () => Promise<void>;

  hydrate: () => Promise<void>;
}

export const useVaultStore = create<VaultState>((set, get) => ({
  isUnlocked: false,
  masterPassword: null,
  hasMasterPassword: false,
  items: [],
  clipboardHistory: [],

  setupMasterPassword: async (password) => {
    await storageSet("vault:has-master", true);
    set({ hasMasterPassword: true, masterPassword: password, isUnlocked: true });
  },

  unlock: async (password) => {
    // Validacao real: tenta desencriptar um item existente (se houver) com a password fornecida
    const items = get().items;
    if (items.length > 0) {
      try {
        await decryptData(password, items[0].encrypted);
      } catch {
        return false;
      }
    }
    set({ masterPassword: password, isUnlocked: true });
    return true;
  },

  lock: () => set({ isUnlocked: false, masterPassword: null }),

  addItem: async (title, type, content, tags = []) => {
    const { masterPassword, items } = get();
    if (!masterPassword) throw new Error("Vault bloqueado.");
    const encrypted = await encryptData(masterPassword, content);
    const item: VaultItem = {
      id: crypto.randomUUID(),
      type,
      title,
      tags,
      encrypted,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    const updated = [item, ...items];
    set({ items: updated });
    await storageSet("vault:items", updated);
  },

  decryptItem: async (item) => {
    const { masterPassword } = get();
    if (!masterPassword) throw new Error("Vault bloqueado.");
    return decryptData(masterPassword, item.encrypted);
  },

  removeItem: async (id) => {
    const updated = get().items.filter((i) => i.id !== id);
    set({ items: updated });
    await storageSet("vault:items", updated);
  },

  pushClipboard: (value, ttlSeconds) => {
    const entry: ClipboardEntry = {
      id: crypto.randomUUID(),
      value,
      createdAt: Date.now(),
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null
    };
    const history = [entry, ...get().clipboardHistory].slice(0, 50);
    set({ clipboardHistory: history });
    void storageSet("vault:clipboard", history);
  },

  clearClipboard: () => {
    set({ clipboardHistory: [] });
    void storageSet("vault:clipboard", []);
  },

  resetVault: async () => {
    set({ items: [], clipboardHistory: [], hasMasterPassword: false, isUnlocked: false, masterPassword: null });
    await storageSet("vault:items", []);
    await storageSet("vault:clipboard", []);
    await storageSet("vault:has-master", false);
  },

  hydrate: async () => {
    const hasMaster = await storageGet<boolean>("vault:has-master");
    const items = await storageGet<VaultItem[]>("vault:items");
    const clipboard = await storageGet<ClipboardEntry[]>("vault:clipboard");
    set({
      hasMasterPassword: !!hasMaster,
      items: (items ?? []).map((i) => ({ ...i, tags: i.tags ?? [] })),
      clipboardHistory: clipboard ?? []
    });
  }
}));
