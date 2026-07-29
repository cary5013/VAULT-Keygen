import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { useAppStore, type Route } from "@/store/useAppStore";

const ITEMS: { route: Route; label: string; keywords: string }[] = [
  { route: "dashboard", label: "Dashboard", keywords: "inicio home" },
  { route: "password", label: "Gerar Password", keywords: "gerador password senha" },
  { route: "passphrase", label: "Gerar Passphrase", keywords: "diceware frase" },
  { route: "username", label: "Gerar Username", keywords: "nome discord steam github" },
  { route: "apikeys", label: "API & Chaves", keywords: "jwt token uuid license" },
  { route: "random", label: "Random Generator", keywords: "aleatorio ipv4 mac cor json" },
  { route: "encoding", label: "Encoding", keywords: "base64 hex url ascii" },
  { route: "hash", label: "Hash Generator", keywords: "sha md5 bcrypt argon2" },
  { route: "qrcode", label: "QR Code", keywords: "qr codigo" },
  { route: "filehash", label: "Hash de Ficheiro", keywords: "checksum ficheiro" },
  { route: "strength", label: "Força & Entropia", keywords: "analisar password entropia" },
  { route: "leakcheck", label: "Verificar Fugas", keywords: "leak breach hibp" },
  { route: "policy", label: "Policy Builder", keywords: "politica regras compliance" },
  { route: "clipboard", label: "Clipboard Manager", keywords: "copiar historico" },
  { route: "updates", label: "Atualizações", keywords: "changelog versao update github" },
  { route: "notes", label: "Notas Seguras", keywords: "notas encriptadas" },
  { route: "vault", label: "Vault", keywords: "cofre encriptado" },
  { route: "settings", label: "Definições", keywords: "tema settings config" }
];

export function CommandPalette() {
  const { commandPaletteOpen, toggleCommandPalette, setRoute } = useAppStore();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ITEMS;
    return ITEMS.filter((i) => (i.label + " " + i.keywords).toLowerCase().includes(q));
  }, [query]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleCommandPalette();
      }
      if (e.key === "Escape") toggleCommandPalette(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [toggleCommandPalette]);

  useEffect(() => {
    if (commandPaletteOpen) { setQuery(""); setSelected(0); }
  }, [commandPaletteOpen]);

  const go = (route: Route) => {
    setRoute(route);
    toggleCommandPalette(false);
  };

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 flex items-start justify-center pt-[14vh]"
          onClick={() => toggleCommandPalette(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-[560px] max-w-[90vw] bg-[var(--surface-2)] border border-[var(--border)] rounded-[18px] shadow-glow overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 h-13 py-3.5 border-b border-[var(--border)]">
              <Search size={16} className="text-vault-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSelected(0); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") setSelected((s) => Math.min(s + 1, results.length - 1));
                  if (e.key === "ArrowUp") setSelected((s) => Math.max(s - 1, 0));
                  if (e.key === "Enter" && results[selected]) go(results[selected].route);
                }}
                placeholder="Pesquisar ferramentas, geradores, definições…"
                className="flex-1 bg-transparent text-[14px] text-vault-text placeholder:text-vault-muted outline-none"
              />
              <kbd className="text-[10px] text-vault-muted border border-[var(--border)] rounded px-1.5 py-0.5">ESC</kbd>
            </div>
            <div className="max-h-[320px] overflow-y-auto py-2">
              {results.length === 0 && (
                <p className="px-4 py-6 text-center text-sm text-vault-muted">Sem resultados.</p>
              )}
              {results.map((item, idx) => (
                <button
                  key={item.route}
                  onClick={() => go(item.route)}
                  onMouseEnter={() => setSelected(idx)}
                  className={`w-full text-left px-4 h-10 flex items-center text-[13.5px] transition-colors ${
                    idx === selected ? "accent-bg-soft accent-text" : "text-vault-subtle"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
