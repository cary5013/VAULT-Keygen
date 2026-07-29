import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DownloadCloud, RotateCw, CheckCircle2 } from "lucide-react";
import type { UpdaterStatus } from "../../../electron/preload";

function formatSize(bytes?: number) {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function UpdateBanner() {
  const [status, setStatus] = useState<UpdaterStatus | null>(null);

  useEffect(() => {
    if (!window.vault?.updater) return;
    return window.vault.updater.onStatus(setStatus);
  }, []);

  if (!status || status.state === "checking" || status.state === "not-available") return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        className="flex items-center gap-3 h-9 pl-3 pr-2 rounded-full bg-[var(--surface-2)] border border-[var(--border)] no-drag"
      >
        {status.state === "available" && (
          <>
            <DownloadCloud size={14} className="accent-text" />
            <span className="text-[12.5px] text-vault-text">
              Atualização {status.version} disponível {status.size ? `· ${formatSize(status.size)}` : ""}
            </span>
            <button
              onClick={() => window.vault?.updater.download()}
              className="h-6 px-2.5 rounded-full text-[11.5px] font-medium"
              style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
            >
              Atualizar
            </button>
          </>
        )}
        {status.state === "downloading" && (
          <>
            <RotateCw size={14} className="text-vault-subtle animate-spin" />
            <span className="text-[12.5px] text-vault-text">A transferir… {status.percent}%</span>
          </>
        )}
        {status.state === "downloaded" && (
          <>
            <CheckCircle2 size={14} className="accent-text" />
            <span className="text-[12.5px] text-vault-text">Pronto a instalar {status.version}</span>
            <button
              onClick={() => window.vault?.updater.install()}
              className="h-6 px-2.5 rounded-full text-[11.5px] font-medium"
              style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
            >
              Reiniciar agora
            </button>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
