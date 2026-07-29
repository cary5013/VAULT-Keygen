import { Minus, Square, X } from "lucide-react";
import { useEffect, useState } from "react";
import { UpdateBanner } from "./UpdateBanner";

const TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  password: "Password Generator",
  passphrase: "Passphrase Generator",
  username: "Username Generator",
  apikeys: "API & Chaves",
  encoding: "Encoding",
  hash: "Hash Generator",
  qrcode: "QR Code",
  strength: "Força & Entropia",
  leakcheck: "Verificar Fugas",
  clipboard: "Clipboard Manager",
  notes: "Notas Seguras",
  vault: "Vault",
  random: "Random Generator",
  filehash: "Hash de Ficheiro",
  policy: "Policy Builder",
  updates: "Atualizações",
  settings: "Definições"
};

export function Topbar({ route }: { route: string }) {
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    setIsElectron(!!window.vault);
  }, []);

  return (
    <div className="h-14 flex items-center justify-between pl-6 pr-3 border-b border-[var(--border)] bg-[var(--surface)] drag shrink-0">
      <div className="flex items-center gap-3">
        <h1 className="text-[14px] font-medium text-vault-text">{TITLES[route] ?? route}</h1>
      </div>

      <div className="flex items-center gap-3">
        <UpdateBanner />
        {isElectron && (
          <div className="flex items-center gap-1 no-drag">
            <button
              onClick={() => window.vault?.window.minimize()}
              className="h-8 w-8 flex items-center justify-center rounded-[8px] text-vault-muted hover:bg-white/[0.07] hover:text-vault-bright transition-colors"
            >
              <Minus size={14} />
            </button>
            <button
              onClick={() => window.vault?.window.maximize()}
              className="h-8 w-8 flex items-center justify-center rounded-[8px] text-vault-muted hover:bg-white/[0.07] hover:text-vault-bright transition-colors"
            >
              <Square size={11} />
            </button>
            <button
              onClick={() => window.vault?.window.close()}
              className="h-8 w-8 flex items-center justify-center rounded-[8px] text-vault-muted hover:bg-white hover:text-black transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
