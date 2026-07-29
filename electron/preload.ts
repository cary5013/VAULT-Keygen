import { contextBridge, ipcRenderer } from "electron";

const api = {
  store: {
    get: (key: string) => ipcRenderer.invoke("store:get", key),
    set: (key: string, value: unknown) => ipcRenderer.invoke("store:set", key, value),
    delete: (key: string) => ipcRenderer.invoke("store:delete", key)
  },
  app: {
    getVersion: () => ipcRenderer.invoke("app:getVersion")
  },
  window: {
    minimize: () => ipcRenderer.invoke("window:minimize"),
    maximize: () => ipcRenderer.invoke("window:maximize"),
    close: () => ipcRenderer.invoke("window:close")
  },
  updater: {
    check: () => ipcRenderer.invoke("updater:check"),
    download: () => ipcRenderer.invoke("updater:download"),
    install: () => ipcRenderer.invoke("updater:install"),
    onStatus: (cb: (status: UpdaterStatus) => void) => {
      const listener = (_e: Electron.IpcRendererEvent, status: UpdaterStatus) => cb(status);
      ipcRenderer.on("updater:status", listener);
      return () => {
        ipcRenderer.removeListener("updater:status", listener);
      };
    }
  }
};

export type UpdaterStatus =
  | { state: "checking" }
  | { state: "available"; version: string; releaseNotes?: string; size?: number }
  | { state: "not-available" }
  | { state: "downloading"; percent: number }
  | { state: "downloaded"; version: string }
  | { state: "error"; message: string };

contextBridge.exposeInMainWorld("vault", api);

export type VaultBridge = typeof api;
