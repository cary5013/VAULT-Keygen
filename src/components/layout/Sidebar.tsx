import {
  LayoutGrid, KeyRound, Type, Fingerprint, Binary, Hash, QrCode, ShieldCheck,
  ShieldAlert, ClipboardList, NotebookText, Lock, Dice5, FileDigit, Settings,
  ChevronsUpDown, FileCog, Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { useAppStore, type Route } from "@/store/useAppStore";
import { clsx } from "@/lib/clsx";

const NAV: { route: Route; label: string; icon: React.ReactNode; group: string }[] = [
  { route: "dashboard", label: "Dashboard", icon: <LayoutGrid size={16} />, group: "Geral" },
  { route: "password", label: "Passwords", icon: <KeyRound size={16} />, group: "Geradores" },
  { route: "passphrase", label: "Passphrases", icon: <Dice5 size={16} />, group: "Geradores" },
  { route: "username", label: "Usernames", icon: <Type size={16} />, group: "Geradores" },
  { route: "apikeys", label: "API & Chaves", icon: <Fingerprint size={16} />, group: "Geradores" },
  { route: "random", label: "Random", icon: <FileDigit size={16} />, group: "Geradores" },
  { route: "encoding", label: "Encoding", icon: <Binary size={16} />, group: "Ferramentas" },
  { route: "hash", label: "Hashing", icon: <Hash size={16} />, group: "Ferramentas" },
  { route: "qrcode", label: "QR Code", icon: <QrCode size={16} />, group: "Ferramentas" },
  { route: "filehash", label: "Hash de Ficheiro", icon: <FileDigit size={16} />, group: "Ferramentas" },
  { route: "strength", label: "Força & Entropia", icon: <ShieldCheck size={16} />, group: "Segurança" },
  { route: "leakcheck", label: "Verificar Fugas", icon: <ShieldAlert size={16} />, group: "Segurança" },
  { route: "policy", label: "Policy Builder", icon: <FileCog size={16} />, group: "Segurança" },
  { route: "clipboard", label: "Clipboard", icon: <ClipboardList size={16} />, group: "Privacidade" },
  { route: "notes", label: "Notas Seguras", icon: <NotebookText size={16} />, group: "Privacidade" },
  { route: "vault", label: "Vault", icon: <Lock size={16} />, group: "Privacidade" },
  { route: "updates", label: "Atualizações", icon: <Sparkles size={16} />, group: "Sistema" },
  { route: "settings", label: "Definições", icon: <Settings size={16} />, group: "Sistema" }
];

const GROUPS = ["Geral", "Geradores", "Ferramentas", "Segurança", "Privacidade", "Sistema"];

export function Sidebar() {
  const { route, setRoute, toggleCommandPalette } = useAppStore();

  return (
    <aside className="w-[248px] shrink-0 h-full flex flex-col border-r border-[var(--border)] bg-[var(--surface)]">
      <div className="h-14 flex items-center gap-2.5 px-5 drag shrink-0 border-b border-[var(--border)]">
        <div className="h-7 w-7 rounded-[9px] flex items-center justify-center" style={{ background: "var(--accent)" }}>
          <Lock size={13} style={{ color: "var(--accent-ink)" }} />
        </div>
        <div className="leading-tight">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-semibold tracking-tight text-[14.5px] text-vault-bright">VAULT</span>
            <span className="text-[9.5px] text-vault-muted font-medium tracking-widest">KEYGEN</span>
          </div>
          <p className="text-[9.5px] text-vault-muted -mt-0.5">by VAULT Interactive</p>
        </div>
      </div>

      <button
        onClick={() => toggleCommandPalette(true)}
        className="mx-3 mt-3 mb-2 flex items-center justify-between h-9 px-3 rounded-[10px] bg-white/[0.04] border border-[var(--border)] text-vault-muted text-[13px] hover:border-[var(--border-hover)] transition-colors focus-ring no-drag shrink-0"
      >
        <span>Pesquisar…</span>
        <span className="flex items-center gap-1 text-[11px]">
          <ChevronsUpDown size={11} /> K
        </span>
      </button>

      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-5">
        {GROUPS.map((group) => (
          <div key={group}>
            <p className="px-3 mb-1.5 text-[10.5px] uppercase tracking-wider text-vault-muted font-semibold">{group}</p>
            <div className="space-y-0.5">
              {NAV.filter((n) => n.group === group).map((item) => {
                const active = route === item.route;
                return (
                  <button
                    key={item.route}
                    onClick={() => setRoute(item.route)}
                    className={clsx("relative w-full nav-item", active && "nav-item-active")}
                  >
                    {active && (
                      <motion.div
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-[10px] accent-bg-soft accent-border border"
                        transition={{ type: "spring", stiffness: 500, damping: 40 }}
                      />
                    )}
                    <span className="relative z-10">{item.icon}</span>
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-5 py-3 border-t border-[var(--border)]">
        <p className="text-[10.5px] text-vault-muted">© VAULT Interactive · 100% offline</p>
      </div>
    </aside>
  );
}
