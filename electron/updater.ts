import { autoUpdater } from "electron-updater";
import { ipcMain, BrowserWindow } from "electron";
import log from "electron-log/main.js";

autoUpdater.logger = log;
autoUpdater.autoDownload = false; // o utilizador decide quando descarregar
autoUpdater.autoInstallOnAppQuit = false; // o utilizador decide quando reiniciar

export function registerUpdater(win: BrowserWindow) {
  const send = (status: unknown) => win.webContents.send("updater:status", status);

  autoUpdater.on("checking-for-update", () => send({ state: "checking" }));

  autoUpdater.on("update-available", (info) => {
    send({
      state: "available",
      version: info.version,
      releaseNotes: typeof info.releaseNotes === "string" ? info.releaseNotes : undefined,
      size: (info.files?.[0] as { size?: number } | undefined)?.size
    });
  });

  autoUpdater.on("update-not-available", () => send({ state: "not-available" }));

  autoUpdater.on("download-progress", (progress) => {
    send({ state: "downloading", percent: Math.round(progress.percent) });
  });

  autoUpdater.on("update-downloaded", (info) => {
    send({ state: "downloaded", version: info.version });
  });

  autoUpdater.on("error", (err) => {
    send({ state: "error", message: err.message });
  });

  ipcMain.handle("updater:check", () => autoUpdater.checkForUpdates());
  ipcMain.handle("updater:download", () => autoUpdater.downloadUpdate());
  ipcMain.handle("updater:install", () => autoUpdater.quitAndInstall());

  // Verificacao silenciosa no arranque (nao instala nada sem confirmacao do utilizador)
  setTimeout(() => autoUpdater.checkForUpdates().catch(() => void 0), 3000);
}
