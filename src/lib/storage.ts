// Abstrai o armazenamento local: em produção (Electron) usa electron-store via IPC,
// em pré-visualização web (vite dev sem electron) usa localStorage como fallback.

export async function storageGet<T>(key: string): Promise<T | undefined> {
  if (window.vault?.store) return (await window.vault.store.get(key)) as T | undefined;
  const raw = localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : undefined;
}

export async function storageSet<T>(key: string, value: T): Promise<void> {
  if (window.vault?.store) {
    await window.vault.store.set(key, value);
    return;
  }
  localStorage.setItem(key, JSON.stringify(value));
}

export async function storageDelete(key: string): Promise<void> {
  if (window.vault?.store) {
    await window.vault.store.delete(key);
    return;
  }
  localStorage.removeItem(key);
}
