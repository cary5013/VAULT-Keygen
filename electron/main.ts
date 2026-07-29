import { app, BrowserWindow, ipcMain, shell, Menu } from "electron";
import path from "node:path";
import Store from "electron-store";
import log from "electron-log/main";
import { registerUpdater } from "./updater";

const isDev = process.env.NODE_ENV === "development";

log.initialize();
log.info("VAULT KeyGen a arrancar...");

// Armazenamento local encriptado a nivel de disco (nunca sai da maquina)
const store = new Store({ name: "vault-data", encryptionKey: "vault-local-only" });

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 640,
    show: false,
    backgroundColor: "#050505",
    titleBarStyle: "hiddenInset",
    frame: process.platform !== "win32" ? true : false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  Menu.setApplicationMenu(null);

  mainWindow.once("ready-to-show", () => mainWindow?.show());

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  registerUpdater(mainWindow);
}

// ---- IPC: armazenamento local (settings, vault cifrado, historico) ----
ipcMain.handle("store:get", (_e, key: string) => store.get(key));
ipcMain.handle("store:set", (_e, key: string, value: unknown) => {
  store.set(key, value);
  return true;
});
ipcMain.handle("store:delete", (_e, key: string) => {
  store.delete(key);
  return true;
});

ipcMain.handle("app:getVersion", () => app.getVersion());
ipcMain.handle("window:minimize", () => mainWindow?.minimize());
ipcMain.handle("window:maximize", () => {
  if (!mainWindow) return;
  mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
});
ipcMain.handle("window:close", () => mainWindow?.close());

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// Endurecimento de seguranca: bloquear navegacao para dominios externos
app.on("web-contents-created", (_event, contents) => {
  contents.on("will-navigate", (e, url) => {
    if (!url.startsWith("http://localhost:5173") && !url.startsWith("file://")) {
      e.preventDefault();
    }
  });
});
