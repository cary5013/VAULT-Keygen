import {
  LayoutGrid, KeyRound, Type, Fingerprint, Binary, Hash, QrCode, ShieldCheck,
  ShieldAlert, ClipboardList, NotebookText, Lock, Dice5, FileDigit, Settings,
  ChevronsUpDown, FileCog, Sparkles, Search
} from "lucide-react";
import { motion } from "framer-motion";
import { useAppStore, type Route } from "@/store/useAppStore";
import { clsx } from "@/lib/clsx";

const NAV: { route: Route; label: string; icon: React.ReactNode; group: string }[] = [
  { route: "dashboard", label: "Dashboard", icon: <LayoutGrid size={15} strokeWidth={1.7} />, group: "Geral" },
  { route: "password", label: "Passwords", icon: <KeyRound size={15} strokeWidth={1.7} />, group: "Geradores" },
  { route: "passphrase", label: "Passphrases", icon: <Dice5 size={15} strokeWidth={1.7} />, group: "Geradores" },
  { route: "username", label: "Usernames", icon: <Type size={15} strokeWidth={1.7} />, group: "Geradores" },
  { route: "apikeys", label: "API & Chaves", icon: <Fingerprint size={15} strokeWidth={1.7} />, group: "Geradores" },
  { route: "encoding", label: "Encoding", icon: <Binary size={15} strokeWidth={1.7} />, group: "Ferramentas" },
  { route: "hash", label: "Hashing", icon: <Hash size={15} strokeWidth={1.7} />, group: "Ferramentas" },
  { route: "qrcode", label: "QR Code", icon: <QrCode size={15} strokeWidth={1.7} />, group: "Ferramentas" },
  { route: "filehash", label: "Hash de Ficheiro", icon: <FileDigit size={15} strokeWidth={1.7} />, group: "Ferramentas" },
  { route: "strength", label: "Força & Entropia", icon: <ShieldCheck size={15} strokeWidth={1.7} />, group: "Segurança" },
  { route: "leakcheck", label: "Verificar Fugas", icon: <ShieldAlert size={15} strokeWidth={1.7} />, group: "Segurança" },
  { route: "policy", label: "Policy Builder", icon: <FileCog size={15} strokeWidth={1.7} />, group: "Segurança" },
  { route: "clipboard", label: "Clipboard", icon: <ClipboardList size={15} strokeWidth={1.7} />, group: "Privacidade" },
  { route: "notes", label: "Notas Seguras", icon: <NotebookText size={15} strokeWidth={1.7} />, group: "Privacidade" },
  { route: "vault", label: "Vault", icon: <Lock size={15} strokeWidth={1.7} />, group: "Privacidade" },
  { route: "updates", label: "Atualizações", icon: <Sparkles size={15} strokeWidth={1.7} />, group: "Sistema" },
  { route: "settings", label: "Definições", icon: <Settings size={15} strokeWidth={1.7} />, group: "Sistema" }
];

const GROUPS = ["Geral", "Geradores", "Ferramentas", "Segurança", "Privacidade", "Sistema"];

export function Sidebar() {
  const { route, setRoute, toggleCommandPalette } = useAppStore();

  return (
    <aside className="w-[252px] shrink-0 h-full flex flex-col border-r border-[var(--border)] bg-[var(--surface)]">
      
      {/* Header */}
      <div className="h-[56px] flex items-center gap-3 px-5 shrink-0 border-b border-[var(--border)]">
        <div 
          className="h-7 w-7 rounded-[9px] flex items-center justify-center"
          style={{ 
            background: "var(--accent)",
            boxShadow: "0 1px 2px rgba(0,0,0,0.25)"
          }}
        >
          <Lock size={13} strokeWidth={2.2} style={{ color: "var(--accent-ink)" }} />
        </div>
        <div className="leading-none">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-semibold tracking-tight text-[14.5px] text-[var(--text)]">
              VAULT
            </span>
            <span className="text-[9.5px] text-[var(--text-muted)] font-medium tracking-[0.14em]">
              KEYGEN
            </span>
          </div>
          <p className="text-[10px] text-[var(--text-faint)] mt-[3px] tracking-wide">
            by VAULT Interactive
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 pt-3.5 pb-1.5">
        <button
          onClick={() => toggleCommandPalette(true)}
          className="w-full flex items-center justify-between h-9 px-3 rounded-[10px] 
                     bg-[var(--surface-2)] border border-[var(--border)] 
                     text-[var(--text-muted)] text-[13px] 
                     hover:border-[var(--border-hover)] hover:bg-[var(--surface-3)]
                     active:scale-[0.985] transition-all duration-150 focus-ring no-drag group"
        >
          <span className="flex items-center gap-2.5">
            <Search size={13.5} strokeWidth={1.8} className="opacity-55 group-hover:opacity-80 transition-opacity" />
            <span>Pesquisar…</span>
          </span>
          <span className="flex items-center gap-1 text-[11px] text-[var(--text-faint)] font-medium">
            <ChevronsUpDown size={11} strokeWidth={1.8} />
            <span>K</span>
          </span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-5 pt-2 space-y-6 scrollbar-thin">
        {GROUPS.map((group) => (
          <div key={group}>
            <p className="px-3 mb-2 text-[10.5px] uppercase tracking-[0.09em] text-[var(--text-muted)] font-semibold select-none">
              {group}
            </p>
            <div className="space-y-[2px]">
              {NAV.filter((n) => n.group === group).map((item) => {
                const active = route === item.route;
                return (
                  <button
                    key={item.route}
                    onClick={() => setRoute(item.route)}
                    className={clsx(
                      "relative w-full flex items-center gap-2.5 h-[36px] px-3 rounded-[10px] text-[13px] font-medium transition-colors duration-150",
                      active 
                        ? "text-[var(--text)]" 
                        : "text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-white/[0.03]"
                    )}
                  >
                    {active && (
                      <motion.div
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-[10px]"
                        style={{ 
                          background: "var(--accent-soft)",
                          border: "1px solid var(--accent-line)"
                        }}
                        transition={{ type: "spring", stiffness: 500, damping: 36 }}
                      />
                    )}
                    <span className={clsx(
                      "relative z-10 flex items-center justify-center transition-colors",
                      active ? "text-[var(--text)]" : "text-[var(--text-muted)]"
                    )}>
                      {item.icon}
                    </span>
                    <span className="relative z-10 truncate tracking-[-0.01em]">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-3.5 border-t border-[var(--border)]">
        <p className="text-[10.5px] text-[var(--text-faint)] tracking-wide">
          © VAULT Interactive · 100% offline
        </p>
      </div>
    </aside>
  );
}