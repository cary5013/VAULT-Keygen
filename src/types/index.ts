export type ThemeName = "black-edition" | "graphite" | "obsidian";

export interface HistoryEntry {
  id: string;
  value: string;
  kind: "password" | "passphrase" | "username" | "token" | "hash" | "uuid";
  createdAt: number;
  favorite: boolean;
}

export interface VaultItem {
  id: string;
  type: "password" | "note" | "license" | "pin" | "key";
  title: string;
  tags: string[];
  encrypted: {
    ciphertext: string;
    iv: string;
    salt: string;
  };
  createdAt: number;
  updatedAt: number;
}

export interface ClipboardEntry {
  id: string;
  value: string;
  createdAt: number;
  expiresAt: number | null;
}

export interface AppStats {
  passwordsGenerated: number;
  codesGenerated: number;
  lastUpdateCheck: number | null;
}
