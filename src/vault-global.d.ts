import type { VaultBridge, UpdaterStatus } from "../electron/preload";

export {};

declare global {
  interface Window {
    vault?: VaultBridge;
  }
  type VaultUpdaterStatus = UpdaterStatus;
}
