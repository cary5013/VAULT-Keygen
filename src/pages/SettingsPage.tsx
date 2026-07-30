import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Download,
  Upload,
  Trash2,
  Check,
  RotateCw,
  Keyboard,
  Database,
  AlertTriangle,
  Palette,
  Monitor,
  HardDrive,
  Lock,
  FileJson,
  ChevronRight,
  Ban,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/store/useAppStore";
import { useHistoryStore } from "@/store/useHistoryStore";
import { useVaultStore } from "@/store/useVaultStore";
import { useToastStore } from "@/store/useToastStore";
import { ACCENT_COLORS } from "@/lib/accent";
import { CURRENT_VERSION } from "@/lib/changelog";
import type { ThemeName } from "@/types";

/* ─── Constants ─────────────────────────────────────────────────────────── */

const THEMES = [
  {
    id: "black-edition" as const,
    label: "Black Edition",
    desc: "Preto profundo · contraste máximo",
    bg: "#050505",
    ring: "rgba(255,255,255,0.08)",
  },
  {
    id: "graphite" as const,
    label: "Graphite",
    desc: "Cinzento escuro · leitura suave",
    bg: "#1C1C1F",
    ring: "rgba(255,255,255,0.08)",
  },
  {
    id: "obsidian" as const,
    label: "Obsidian",
    desc: "Preto acinzentado · tom quente",
    bg: "#0D0D0F",
    ring: "rgba(255,255,255,0.08)",
  },
] satisfies ReadonlyArray<{
  id: ThemeName;
  label: string;
  desc: string;
  bg: string;
  ring: string;
}>;

/**
 * Temas indisponíveis por cor de destaque.
 * Chave = accent id (de ACCENT_COLORS).
 * Valor = lista de ThemeName bloqueados com essa cor.
 *
 * Exemplo: com a cor "amber", Graphite e Obsidian ficam bloqueados.
 * Ajusta os ids reais dos teus ACCENT_COLORS.
 */
const UNAVAILABLE_THEMES_BY_ACCENT: Readonly<
  Partial<Record<string, ReadonlyArray<ThemeName>>>
> = {
  // amber: ["graphite", "obsidian"],
  // lime: ["obsidian"],
  // rose: ["graphite"],
};

const SHORTCUTS = [
  { keys: ["Ctrl", "K"], desc: "Abrir pesquisa global" },
  { keys: ["Esc"], desc: "Fechar pesquisa ou diálogos" },
  { keys: ["↑", "↓"], desc: "Navegar resultados" },
  { keys: ["Enter"], desc: "Selecionar item destacado" },
] as const;

const PRIVACY_POINTS = [
  { label: "100% offline", detail: "Sem pedidos de rede" },
  { label: "Sem telemetria", detail: "Nada é enviado" },
  { label: "Sem tracking", detail: "Zero analytics" },
  { label: "Sem publicidade", detail: "Interface limpa" },
  { label: "Processamento local", detail: "Tudo no teu dispositivo" },
] as const;

const BACKUP_VERSION = 1;
const BACKUP_FILENAME = "vault-backup.json";

/* ─── Types ─────────────────────────────────────────────────────────────── */

interface BackupPayload {
  version: number;
  exportedAt: number;
  history: unknown[];
}

/* ─── Pure utilities ────────────────────────────────────────────────────── */

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function estimateJsonSize(data: unknown): number {
  return new Blob([JSON.stringify(data)]).size;
}

function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function isValidBackup(payload: unknown): payload is BackupPayload {
  if (typeof payload !== "object" || payload === null) return false;
  const p = payload as Record<string, unknown>;
  return (
    typeof p.version === "number" &&
    typeof p.exportedAt === "number" &&
    Array.isArray(p.history)
  );
}

function getUnavailableThemes(accentId: string): ReadonlyArray<ThemeName> {
  return UNAVAILABLE_THEMES_BY_ACCENT[accentId] ?? [];
}

function isThemeAvailable(themeId: ThemeName, accentId: string): boolean {
  return !getUnavailableThemes(accentId).includes(themeId);
}

function firstAvailableTheme(accentId: string): ThemeName {
  const blocked = getUnavailableThemes(accentId);
  const found = THEMES.find((t) => !blocked.includes(t.id));
  return found?.id ?? THEMES[0].id;
}

/* ─── Section shell ─────────────────────────────────────────────────────── */

function Section({
  icon,
  title,
  description,
  children,
  danger = false,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border ${
        danger
          ? "border-red-500/20 bg-red-500/[0.03]"
          : "border-white/[0.08] bg-white/[0.02]"
      }`}
    >
      <header className="flex items-start gap-3 px-6 pt-5 pb-4">
        <div
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            danger
              ? "bg-red-500/10 text-red-400"
              : "bg-white/[0.06] text-vault-muted"
          }`}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <h2
            className={`text-[14px] font-semibold tracking-tight ${
              danger ? "text-red-300" : "text-vault-bright"
            }`}
          >
            {title}
          </h2>
          {description ? (
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-vault-muted">
              {description}
            </p>
          ) : null}
        </div>
      </header>
      <div className="px-6 pb-6">{children}</div>
    </section>
  );
}

/* ─── Accent ────────────────────────────────────────────────────────────── */

function AccentSection({
  accentId,
  onSelect,
}: {
  accentId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <Section
      icon={<Palette size={15} />}
      title="Cor de destaque"
      description="Aplicada em botões, seleções e realces em toda a aplicação"
    >
      <div className="flex flex-wrap gap-2.5">
        {ACCENT_COLORS.map((a) => {
          const active = accentId === a.id;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => onSelect(a.id)}
              title={a.label}
              aria-label={a.label}
              aria-pressed={active}
              className="group relative h-10 w-10 rounded-full transition-transform hover:scale-110 active:scale-95 focus-ring"
              style={{ background: a.hex }}
            >
              <span
                className="absolute inset-0 rounded-full transition-shadow"
                style={{
                  boxShadow: active
                    ? `0 0 0 2px #0A0A0B, 0 0 0 3.5px ${a.hex}`
                    : "0 1px 3px rgba(0,0,0,0.45)",
                }}
              />
              {active ? (
                <Check
                  size={15}
                  strokeWidth={3}
                  className="absolute inset-0 m-auto"
                  style={{ color: a.ink }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </Section>
  );
}

/* ─── Theme ─────────────────────────────────────────────────────────────── */

function ThemeSection({
  theme,
  accentId,
  onSelect,
}: {
  theme: ThemeName;
  accentId: string;
  onSelect: (t: ThemeName) => void;
}) {
  const unavailable = getUnavailableThemes(accentId);

  return (
    <Section
      icon={<Monitor size={15} />}
      title="Tema"
      description="Tonalidade de fundo da interface · algumas combinações ficam indisponíveis"
    >
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {THEMES.map((t) => {
          const active = theme === t.id;
          const blocked = unavailable.includes(t.id);

          return (
            <button
              key={t.id}
              type="button"
              disabled={blocked}
              onClick={() => {
                if (!blocked) onSelect(t.id);
              }}
              aria-pressed={active}
              aria-disabled={blocked}
              title={
                blocked
                  ? "Indisponível com a cor de destaque atual"
                  : t.label
              }
              className={`group relative overflow-hidden rounded-xl border p-3 text-left transition-all ${
                blocked
                  ? "cursor-not-allowed border-white/[0.05] opacity-45"
                  : active
                    ? "accent-border accent-bg-soft"
                    : "border-white/[0.08] hover:border-white/[0.14] hover:bg-white/[0.03]"
              }`}
            >
              <div
                className="relative mb-2.5 h-9 overflow-hidden rounded-lg border"
                style={{
                  background: t.bg,
                  borderColor: t.ring,
                }}
              >
                {blocked ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <Ban size={14} className="text-white/70" />
                  </div>
                ) : null}
              </div>

              <p className="text-[12.5px] font-medium text-vault-bright">
                {t.label}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-vault-muted">
                {blocked ? "Indisponível com esta cor" : t.desc}
              </p>

              {active && !blocked ? (
                <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full accent-bg">
                  <Check size={11} strokeWidth={3} className="text-white" />
                </span>
              ) : null}

              {blocked ? (
                <span className="absolute right-2.5 top-2.5 rounded-md border border-white/10 bg-black/60 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white/70">
                  Bloqueado
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {unavailable.length > 0 ? (
        <p className="mt-3 flex items-start gap-2 text-[11.5px] leading-relaxed text-vault-muted">
          <Ban size={12} className="mt-0.5 shrink-0 opacity-60" />
          A cor de destaque atual limita alguns temas para manter contraste e
          legibilidade.
        </p>
      ) : null}
    </Section>
  );
}

/* ─── Updates ───────────────────────────────────────────────────────────── */

function UpdatesSection({
  version,
  onOpen,
}: {
  version: string;
  onOpen: () => void;
}) {
  return (
    <Section
      icon={<RotateCw size={15} />}
      title="Atualizações"
      description={`Versão instalada · v${version}`}
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-left transition-colors hover:border-white/[0.14] hover:bg-white/[0.05]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06]">
            <RotateCw size={14} className="text-vault-muted" />
          </div>
          <div>
            <p className="text-[13px] font-medium text-vault-bright">
              Ver notas de versão
            </p>
            <p className="text-[11.5px] text-vault-muted">
              Changelog e atualizações disponíveis
            </p>
          </div>
        </div>
        <ChevronRight size={16} className="text-vault-muted" />
      </button>
    </Section>
  );
}

/* ─── Shortcuts ─────────────────────────────────────────────────────────── */

function ShortcutsSection() {
  return (
    <Section
      icon={<Keyboard size={15} />}
      title="Atalhos de teclado"
      description="Navegação rápida sem rato"
    >
      <ul className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.08]">
        {SHORTCUTS.map((s) => (
          <li
            key={s.desc}
            className="flex items-center justify-between gap-4 bg-white/[0.02] px-4 py-2.5"
          >
            <span className="text-[13px] text-vault-subtle">{s.desc}</span>
            <span className="flex shrink-0 items-center gap-1">
              {s.keys.map((k) => (
                <kbd
                  key={k}
                  className="min-w-[26px] rounded-md border border-white/[0.1] bg-white/[0.06] px-1.5 py-0.5 text-center font-mono text-[11px] text-vault-bright"
                >
                  {k}
                </kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ─── Storage ───────────────────────────────────────────────────────────── */

function StorageSection({
  historyCount,
  historySize,
  vaultCount,
  vaultSize,
  totalSize,
}: {
  historyCount: number;
  historySize: number;
  vaultCount: number;
  vaultSize: number;
  totalSize: number;
}) {
  const rows = [
    {
      label: "Histórico",
      value: `${historyCount} itens`,
      size: formatBytes(historySize),
      emphasize: false,
    },
    {
      label: "Vault",
      value: `${vaultCount} itens`,
      size: formatBytes(vaultSize),
      emphasize: false,
    },
    {
      label: "Total estimado",
      value: formatBytes(totalSize),
      size: "local",
      emphasize: true,
    },
  ];

  return (
    <Section
      icon={<HardDrive size={15} />}
      title="Armazenamento local"
      description="Todos os dados permanecem apenas neste computador"
    >
      <div className="overflow-hidden rounded-xl border border-white/[0.08]">
        {rows.map((row, i) => (
          <div
            key={row.label}
            className={`flex items-center justify-between px-4 py-3 ${
              i < rows.length - 1 ? "border-b border-white/[0.06]" : ""
            } ${row.emphasize ? "bg-white/[0.03]" : "bg-white/[0.015]"}`}
          >
            <div>
              <p className="text-[12px] uppercase tracking-wide text-vault-muted">
                {row.label}
              </p>
              <p className="mt-0.5 text-[14px] font-medium text-vault-bright">
                {row.value}
              </p>
            </div>
            <span className="text-[12px] text-vault-muted">{row.size}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ─── Backup ────────────────────────────────────────────────────────────── */

function BackupSection({
  onExport,
  onImportClick,
  importRef,
  onImportChange,
}: {
  onExport: () => void;
  onImportClick: () => void;
  importRef: RefObject<HTMLInputElement | null>;
  onImportChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <Section
      icon={<FileJson size={15} />}
      title="Backup e restauro"
      description="Os dados nunca saem do computador a menos que exportes"
    >
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Button onClick={onExport} className="w-full justify-center">
          <Download size={14} />
          Exportar
        </Button>
        <Button
          variant="secondary"
          onClick={onImportClick}
          className="w-full justify-center"
        >
          <Upload size={14} />
          Importar
        </Button>
      </div>
      <input
        ref={importRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={onImportChange}
      />
      <p className="mt-3 text-[11.5px] leading-relaxed text-vault-muted">
        Formato JSON · versão {BACKUP_VERSION} · compatível com futuras
        versões da app
      </p>
    </Section>
  );
}

/* ─── Privacy ───────────────────────────────────────────────────────────── */

function PrivacySection() {
  return (
    <Section
      icon={<Lock size={15} />}
      title="Privacidade"
      description="Compromissos garantidos pela arquitetura da aplicação"
    >
      <ul className="space-y-1.5">
        {PRIVACY_POINTS.map((p) => (
          <li
            key={p.label}
            className="flex items-center gap-3 rounded-lg px-1 py-1.5"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full accent-bg-soft">
              <Check size={11} strokeWidth={3} className="accent-text" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-[13px] font-medium text-vault-bright">
                {p.label}
              </span>
              <span className="ml-2 text-[12px] text-vault-muted">
                {p.detail}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ─── Data & Danger ─────────────────────────────────────────────────────── */

function DataSection({ onClear }: { onClear: () => void }) {
  return (
    <Section
      icon={<Database size={15} />}
      title="Dados"
      description="Apagar apenas o histórico de gerações guardado localmente"
    >
      <Button variant="danger-ghost" onClick={onClear}>
        <Trash2 size={14} />
        Limpar histórico
      </Button>
    </Section>
  );
}

function DangerSection({
  confirming,
  onRequest,
  onCancel,
  onConfirm,
}: {
  confirming: boolean;
  onRequest: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Section
      icon={<AlertTriangle size={15} />}
      title="Zona de perigo"
      description="Repõe a aplicação por completo · histórico, vault e clipboard"
      danger
    >
      {!confirming ? (
        <Button variant="danger-ghost" onClick={onRequest}>
          <Trash2 size={14} />
          Repor aplicação
        </Button>
      ) : (
        <div className="flex flex-col gap-3 rounded-xl border border-red-500/25 bg-red-500/[0.06] p-4">
          <p className="text-[13px] leading-relaxed text-red-200/90">
            Esta ação é{" "}
            <strong className="font-semibold">irreversível</strong>. Todo o
            histórico, vault e clipboard serão apagados permanentemente.
          </p>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={onCancel}>
              Cancelar
            </Button>
            <Button size="sm" variant="primary" onClick={onConfirm}>
              Sim, repor tudo
            </Button>
          </div>
        </div>
      )}
    </Section>
  );
}

/* ─── Page ──────────────────────────────────────────────────────────────── */

export function SettingsPage() {
  const { theme, setTheme, accentId, setAccent, setRoute } = useAppStore();
  const { entries, clear } = useHistoryStore();
  const { items, clipboardHistory, resetVault } = useVaultStore();
  const pushToast = useToastStore((s) => s.push);

  const importRef = useRef<HTMLInputElement>(null);
  const [resetConfirm, setResetConfirm] = useState(false);

  /* Se a cor atual torna o tema ativo indisponível, migra para o 1.º válido */
  useEffect(() => {
    if (!isThemeAvailable(theme, accentId)) {
      setTheme(firstAvailableTheme(accentId));
    }
  }, [accentId, theme, setTheme]);

  const metrics = useMemo(() => {
    const historySize = estimateJsonSize(entries);
    const vaultSize = estimateJsonSize(items);
    const clipboardSize = estimateJsonSize(clipboardHistory);
    return {
      historySize,
      vaultSize,
      totalSize: historySize + vaultSize + clipboardSize,
    };
  }, [entries, items, clipboardHistory]);

  const handleAccentSelect = useCallback(
    (id: string) => {
      setAccent(id);
      if (!isThemeAvailable(theme, id)) {
        const next = firstAvailableTheme(id);
        setTheme(next);
        pushToast(
          "Tema ajustado automaticamente para manter contraste",
          "success"
        );
      }
    },
    [theme, setAccent, setTheme, pushToast]
  );

  const handleExport = useCallback(() => {
    downloadJson(
      {
        version: BACKUP_VERSION,
        exportedAt: Date.now(),
        history: entries,
      } satisfies BackupPayload,
      BACKUP_FILENAME
    );
    pushToast("Backup exportado com sucesso", "success");
  }, [entries, pushToast]);

  const handleImport = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed: unknown = JSON.parse(text);
        if (!isValidBackup(parsed)) {
          pushToast("Ficheiro de backup inválido", "error");
          return;
        }
        pushToast(
          "Backup validado. A importação completa chega em breve.",
          "success"
        );
      } catch {
        pushToast("Não foi possível ler o ficheiro", "error");
      }
    },
    [pushToast]
  );

  const handleImportChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      void handleImport(file);
      e.target.value = "";
    },
    [handleImport]
  );

  const handleClear = useCallback(() => {
    clear();
    pushToast("Histórico limpo", "success");
  }, [clear, pushToast]);

  const handleReset = useCallback(async () => {
    clear();
    await resetVault();
    pushToast("Aplicação reposta com sucesso", "success");
    setResetConfirm(false);
  }, [clear, resetVault, pushToast]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 pb-12">
      <header className="mb-1 px-0.5">
        <h1 className="text-[18px] font-semibold tracking-tight text-vault-bright">
          Definições
        </h1>
        <p className="mt-1 text-[13px] text-vault-muted">
          Preferências, armazenamento e privacidade
        </p>
      </header>

      <AccentSection accentId={accentId} onSelect={handleAccentSelect} />
      <ThemeSection
        theme={theme}
        accentId={accentId}
        onSelect={setTheme}
      />
      <UpdatesSection
        version={CURRENT_VERSION}
        onOpen={() => setRoute("updates")}
      />
      <ShortcutsSection />
      <StorageSection
        historyCount={entries.length}
        historySize={metrics.historySize}
        vaultCount={items.length}
        vaultSize={metrics.vaultSize}
        totalSize={metrics.totalSize}
      />
      <BackupSection
        onExport={handleExport}
        onImportClick={() => importRef.current?.click()}
        importRef={importRef}
        onImportChange={handleImportChange}
      />
      <PrivacySection />
      <DataSection onClear={handleClear} />
      <DangerSection
        confirming={resetConfirm}
        onRequest={() => setResetConfirm(true)}
        onCancel={() => setResetConfirm(false)}
        onConfirm={handleReset}
      />

      <footer className="pt-4 text-center text-[11.5px] text-vault-muted">
        VAULT KeyGen v{CURRENT_VERSION} · por VAULT Interactive · Feito para
        privacidade
      </footer>
    </div>
  );
}