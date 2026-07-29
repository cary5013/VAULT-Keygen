import { useRef, useState } from "react";
import { Download, Upload, Trash2, Shield, Check, RotateCw, Keyboard, Database, AlertTriangle } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/store/useAppStore";
import { useHistoryStore } from "@/store/useHistoryStore";
import { useVaultStore } from "@/store/useVaultStore";
import { useToastStore } from "@/store/useToastStore";
import { ACCENT_COLORS } from "@/lib/accent";
import { CURRENT_VERSION } from "@/lib/changelog";
import type { ThemeName } from "@/types";

const THEMES: { id: ThemeName; label: string; desc: string; bg: string }[] = [
  { id: "black-edition", label: "Black Edition", desc: "Preto profundo, contraste máximo", bg: "#050505" },
  { id: "graphite", label: "Graphite", desc: "Cinzento escuro, mais suave", bg: "#1C1C1F" },
  { id: "obsidian", label: "Obsidian", desc: "Preto acinzentado, quente", bg: "#0D0D0F" }
];

const SHORTCUTS: { keys: string; desc: string }[] = [
  { keys: "Ctrl/⌘ + K", desc: "Abrir pesquisa global (Command Palette)" },
  { keys: "Esc", desc: "Fechar pesquisa global ou diálogos" },
  { keys: "↑ / ↓", desc: "Navegar entre resultados da pesquisa" },
  { keys: "Enter", desc: "Selecionar item destacado na pesquisa" }
];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SettingsPage() {
  const { theme, setTheme, accentId, setAccent, setRoute } = useAppStore();
  const { entries, clear } = useHistoryStore();
  const { items, clipboardHistory, resetVault } = useVaultStore();
  const importRef = useRef<HTMLInputElement>(null);
  const [resetConfirm, setResetConfirm] = useState(false);

  const exportBackup = () => {
    const backup = { version: 1, exportedAt: Date.now(), history: entries };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "vault-backup.json"; a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = async (file: File) => {
    const text = await file.text();
    JSON.parse(text); // valida o formato; a fusão de dados fica para uma versão futura
  };

  const historySize = new Blob([JSON.stringify(entries)]).size;
  const vaultSize = new Blob([JSON.stringify(items)]).size;
  const clipboardSize = new Blob([JSON.stringify(clipboardHistory)]).size;
  const totalSize = historySize + vaultSize + clipboardSize;

  const doReset = async () => {
    clear();
    await resetVault();
    useToastStore.getState().push("Aplicação reposta com sucesso", "success");
    setResetConfirm(false);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <Card className="p-5">
        <CardHeader title="Cor de destaque" subtitle="Aplicada em botões, seleções e realces em toda a app" />
        <div className="px-5 pb-5 flex flex-wrap gap-3">
          {ACCENT_COLORS.map((a) => {
            const active = accentId === a.id;
            return (
              <button
                key={a.id}
                onClick={() => setAccent(a.id)}
                title={a.label}
                className="h-11 w-11 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95 focus-ring"
                style={{
                  background: a.hex,
                  boxShadow: active ? `0 0 0 2px #0A0A0B, 0 0 0 4px ${a.hex}` : "0 1px 2px rgba(0,0,0,0.4)"
                }}
              >
                {active && <Check size={16} style={{ color: a.ink }} strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="p-5">
        <CardHeader title="Tema" subtitle="Tonalidade de fundo da aplicação" />
        <div className="px-5 pb-5 grid grid-cols-3 gap-3">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`p-3 rounded-2xl border text-left transition-colors ${theme === t.id ? "accent-border accent-bg-soft" : "border-white/10 hover:bg-white/[0.04]"}`}
            >
              <div className="h-10 rounded-xl mb-2 border border-white/10" style={{ background: t.bg }} />
              <p className="text-[12.5px] font-medium text-vault-bright">{t.label}</p>
              <p className="text-[11px] text-vault-muted">{t.desc}</p>
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <CardHeader
          title="Atualizações"
          subtitle={`Versão instalada: v${CURRENT_VERSION}`}
          icon={<RotateCw size={16} />}
          action={<Button size="sm" onClick={() => setRoute("updates")}>Abrir Atualizações</Button>}
        />
      </Card>

      <Card className="p-5">
        <CardHeader title="Atalhos de teclado" icon={<Keyboard size={16} />} />
        <div className="px-5 pb-5 space-y-2">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="flex items-center justify-between">
              <span className="text-[13px] text-vault-subtle">{s.desc}</span>
              <kbd className="text-[11px] text-vault-bright bg-white/[0.06] border border-[var(--border)] rounded-md px-2 py-1 font-mono">{s.keys}</kbd>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <CardHeader title="Armazenamento local" subtitle="Tudo guardado apenas neste computador" icon={<Database size={16} />} />
        <div className="px-5 pb-5 grid grid-cols-3 gap-4">
          <div>
            <p className="text-[11px] text-vault-muted uppercase tracking-wide">Histórico</p>
            <p className="text-[15px] font-medium text-vault-bright mt-0.5">{entries.length} itens</p>
            <p className="text-[11px] text-vault-muted">{formatBytes(historySize)}</p>
          </div>
          <div>
            <p className="text-[11px] text-vault-muted uppercase tracking-wide">Vault</p>
            <p className="text-[15px] font-medium text-vault-bright mt-0.5">{items.length} itens</p>
            <p className="text-[11px] text-vault-muted">{formatBytes(vaultSize)}</p>
          </div>
          <div>
            <p className="text-[11px] text-vault-muted uppercase tracking-wide">Total</p>
            <p className="text-[15px] font-medium text-vault-bright mt-0.5">{formatBytes(totalSize)}</p>
            <p className="text-[11px] text-vault-muted">estimado</p>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <CardHeader title="Backup e Restauro" subtitle="Os seus dados nunca saem do computador a menos que exporte" />
        <div className="px-5 pb-5 flex gap-2">
          <Button onClick={exportBackup} className="flex-1"><Download size={14} /> Exportar backup</Button>
          <Button variant="secondary" onClick={() => importRef.current?.click()} className="flex-1"><Upload size={14} /> Importar backup</Button>
          <input ref={importRef} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && importBackup(e.target.files[0])} />
        </div>
      </Card>

      <Card className="p-5">
        <CardHeader title="Privacidade" icon={<Shield size={16} />} />
        <div className="px-5 pb-5 space-y-2">
          {["Modo 100% offline", "Sem telemetria", "Sem tracking", "Sem publicidade", "Todo o processamento é local"].map((s) => (
            <p key={s} className="text-[13px] text-vault-subtle flex gap-2"><span className="accent-text">✓</span> {s}</p>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <CardHeader title="Dados" subtitle="Apagar histórico de gerações guardado localmente" />
        <div className="px-5 pb-5">
          <Button variant="danger-ghost" onClick={clear}><Trash2 size={14} /> Limpar histórico</Button>
        </div>
      </Card>

      <Card className="p-5" style={{ borderColor: "rgba(255,255,255,0.15)" }}>
        <CardHeader title="Zona de perigo" subtitle="Repõe a aplicação por completo: histórico, vault e clipboard" icon={<AlertTriangle size={16} />} />
        <div className="px-5 pb-5">
          {!resetConfirm ? (
            <Button variant="danger-ghost" onClick={() => setResetConfirm(true)}><Trash2 size={14} /> Repor aplicação</Button>
          ) : (
            <div className="flex items-center gap-2">
              <p className="text-[12.5px] text-vault-muted flex-1">Esta ação é irreversível. Tem a certeza?</p>
              <Button size="sm" variant="secondary" onClick={() => setResetConfirm(false)}>Cancelar</Button>
              <Button size="sm" variant="primary" onClick={doReset}>Sim, repor tudo</Button>
            </div>
          )}
        </div>
      </Card>

      <p className="text-center text-[11.5px] text-vault-muted pt-2">VAULT KeyGen v{CURRENT_VERSION} · por VAULT Interactive · Feito para privacidade.</p>
    </div>
  );
}
