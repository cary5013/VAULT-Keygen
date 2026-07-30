import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import {
  Sparkles,
  Wrench,
  ShieldCheck,
  TrendingUp,
  DownloadCloud,
  RotateCw,
  CheckCircle2,
  ExternalLink,
  Search,
  Calendar,
  AlertCircle,
  Package,
  GitBranch,
  Bell,
  BellOff,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/Controls";
import {
  CHANGELOG,
  CHANGE_TYPE_LABEL,
  CURRENT_VERSION,
  type ChangeType,
} from "@/lib/changelog";
import type { UpdaterStatus } from "../../electron/preload";

/* ─── Constants ─────────────────────────────────────────────────────────── */

const TYPE_META: Record<
  ChangeType,
  { icon: ReactNode; label: string; color: string }
> = {
  feature: {
    icon: <Sparkles size={12} strokeWidth={1.8} />,
    label: CHANGE_TYPE_LABEL.feature,
    color: "var(--warning)",
  },
  fix: {
    icon: <Wrench size={12} strokeWidth={1.8} />,
    label: CHANGE_TYPE_LABEL.fix,
    color: "var(--accent-2)",
  },
  improvement: {
    icon: <TrendingUp size={12} strokeWidth={1.8} />,
    label: CHANGE_TYPE_LABEL.improvement,
    color: "var(--success)",
  },
  security: {
    icon: <ShieldCheck size={12} strokeWidth={1.8} />,
    label: CHANGE_TYPE_LABEL.security,
    color: "var(--danger)",
  },
};

const FILTERS: ReadonlyArray<{ id: ChangeType | "all"; label: string }> = [
  { id: "all", label: "Tudo" },
  { id: "feature", label: CHANGE_TYPE_LABEL.feature },
  { id: "fix", label: CHANGE_TYPE_LABEL.fix },
  { id: "improvement", label: CHANGE_TYPE_LABEL.improvement },
  { id: "security", label: CHANGE_TYPE_LABEL.security },
];

const GITHUB_RELEASES = "https://github.com/cary5013/vault-keygen/releases";
const GITHUB_REPO = "https://github.com/cary5013/vault-keygen";

type ChangelogVersion = (typeof CHANGELOG)[number];
type ChangelogEntry = ChangelogVersion["entries"][number];

/* ─── Utilities ─────────────────────────────────────────────────────────── */

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("pt-PT", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function formatMegabytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ─── Updater status ────────────────────────────────────────────────────── */

function UpdaterStatusView({ status }: { status: UpdaterStatus }) {
  switch (status.state) {
    case "checking":
      return (
        <p className="flex items-center gap-2.5 text-[13.5px] text-[var(--text-secondary)]">
          <RotateCw size={14} strokeWidth={1.8} className="animate-spin text-[var(--accent-2)]" />
          A contactar o servidor de atualizações…
        </p>
      );

    case "not-available":
      return (
        <p className="flex items-center gap-2.5 text-[13.5px] text-[var(--text)]">
          <CheckCircle2 size={15} strokeWidth={1.8} className="text-[var(--success)]" />
          Já tem a versão mais recente instalada.
        </p>
      );

    case "available":
      return (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13.5px] font-medium text-[var(--text)]">
              Nova versão disponível
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">
              v{status.version}
              {typeof status.size === "number" && status.size > 0
                ? ` · ${formatMegabytes(status.size)}`
                : ""}
            </p>
          </div>
          <button
            onClick={() => window.vault?.updater?.download()}
            className="h-9 px-4 rounded-xl text-[13px] font-medium
                       bg-[var(--accent)] text-[var(--accent-ink)]
                       hover:bg-[var(--accent-hover)] active:scale-[0.98]
                       transition-all duration-150"
          >
            Descarregar agora
          </button>
        </div>
      );

    case "downloading": {
      const percent = Math.min(100, Math.max(0, Number(status.percent) || 0));
      return (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3 text-[13px]">
            <span className="text-[var(--text-muted)]">A transferir atualização…</span>
            <span className="font-mono tabular-nums text-[var(--text)]">{percent}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]">
            <motion.div
              className="h-full rounded-full"
              initial={false}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              style={{ background: "var(--accent)" }}
            />
          </div>
        </div>
      );
    }

    case "downloaded":
      return (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13.5px] font-medium text-[var(--text)]">
              Versão pronta a instalar
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">
              v{status.version}
            </p>
          </div>
          <button
            onClick={() => window.vault?.updater?.install()}
            className="h-9 px-4 rounded-xl text-[13px] font-medium
                       bg-[var(--accent)] text-[var(--accent-ink)]
                       hover:bg-[var(--accent-hover)] active:scale-[0.98]
                       transition-all duration-150"
          >
            Reiniciar e instalar
          </button>
        </div>
      );

    case "error":
      return (
        <p className="flex items-start gap-2.5 text-[13.5px] text-[var(--text-secondary)]">
          <AlertCircle size={15} strokeWidth={1.8} className="mt-0.5 shrink-0 text-[var(--danger)]" />
          <span>
            Erro ao verificar
            {status.message ? `: ${status.message}` : "."}
          </span>
        </p>
      );

    default:
      return null;
  }
}

/* ─── External update ───────────────────────────────────────────────────── */

function ExternalUpdateSection() {
  const [status, setStatus] = useState<UpdaterStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [isElectron, setIsElectron] = useState(false);
  const [autoCheck, setAutoCheck] = useState(() => {
    try {
      return localStorage.getItem("vault-auto-update-check") !== "false";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const hasVault = typeof window !== "undefined" && !!window.vault;
    setIsElectron(hasVault);

    if (!window.vault?.updater?.onStatus) return;

    const unsubscribe = window.vault.updater.onStatus((next) => {
      setStatus(next);
      if (next.state !== "checking") setChecking(false);
    });

    return typeof unsubscribe === "function" ? unsubscribe : undefined;
  }, []);

  const handleCheck = useCallback(() => {
    setChecking(true);
    if (window.vault?.updater?.check) {
      window.vault.updater.check();
      return;
    }
    const timer = window.setTimeout(() => setChecking(false), 900);
    return () => window.clearTimeout(timer);
  }, []);

  const toggleAutoCheck = () => {
    const next = !autoCheck;
    setAutoCheck(next);
    try {
      localStorage.setItem("vault-auto-update-check", String(next));
    } catch {
      /* ignore */
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
    >
      <div className="flex items-start gap-3 px-6 pt-5 pb-4 border-b border-[var(--border)]">
        <div className="h-9 w-9 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0">
          <DownloadCloud size={16} strokeWidth={1.8} className="text-[var(--text)]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[14.5px] font-medium text-[var(--text)]">Atualização externa</h2>
            <span
              className="h-6 px-2.5 rounded-lg text-[11.5px] font-medium tabular-nums
                         bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-muted)]"
            >
              v{CURRENT_VERSION}
            </span>
          </div>
          <p className="mt-0.5 text-[12.5px] text-[var(--text-faint)]">
            GitHub Releases · verificação e instalação dentro da app
          </p>
        </div>
      </div>

      <div className="px-6 py-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleCheck}
            disabled={checking}
            className="h-10 px-4 rounded-xl flex items-center gap-2 text-[13.5px] font-medium
                       bg-[var(--accent)] text-[var(--accent-ink)]
                       hover:bg-[var(--accent-hover)] active:scale-[0.98]
                       disabled:opacity-50 disabled:pointer-events-none
                       transition-all duration-150"
          >
            <RotateCw size={14} strokeWidth={1.8} className={checking ? "animate-spin" : ""} />
            {checking ? "A verificar…" : "Verificar atualizações"}
          </button>

          <button
            onClick={() => window.open(GITHUB_RELEASES, "_blank", "noopener,noreferrer")}
            className="h-10 px-4 rounded-xl flex items-center gap-2 text-[13.5px] font-medium
                       border border-[var(--border)] bg-[var(--surface-2)]
                       text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-hover)]
                       active:scale-[0.98] transition-all duration-150"
          >
            <ExternalLink size={14} strokeWidth={1.8} />
            Releases
          </button>

          <button
            onClick={() => window.open(GITHUB_REPO, "_blank", "noopener,noreferrer")}
            className="h-10 px-4 rounded-xl flex items-center gap-2 text-[13.5px] font-medium
                       border border-[var(--border)] bg-[var(--surface-2)]
                       text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-hover)]
                       active:scale-[0.98] transition-all duration-150"
          >
            <GitBranch size={14} strokeWidth={1.8} />
            Repositório
          </button>
        </div>

        <button
          onClick={toggleAutoCheck}
          className="flex items-center gap-3 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)]
                     px-4 py-3 text-left hover:border-[var(--border-hover)] transition-all duration-150"
        >
          <div className="h-8 w-8 rounded-lg bg-[var(--surface-3)] border border-[var(--border)] flex items-center justify-center shrink-0">
            {autoCheck ? (
              <Bell size={14} strokeWidth={1.8} className="text-[var(--text)]" />
            ) : (
              <BellOff size={14} strokeWidth={1.8} className="text-[var(--text-muted)]" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-[var(--text)]">
              Verificar automaticamente ao iniciar
            </p>
            <p className="text-[11.5px] text-[var(--text-faint)] mt-0.5">
              {autoCheck ? "Ativado — procura atualizações ao abrir a app" : "Desativado"}
            </p>
          </div>
          <div
            className={`h-5 w-9 rounded-full transition-colors duration-200 relative ${
              autoCheck ? "bg-[var(--accent)]" : "bg-[var(--surface-3)]"
            }`}
          >
            <div
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
                autoCheck ? "translate-x-4" : "translate-x-0.5"
              }`}
            />
          </div>
        </button>

        {!isElectron && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3">
            <Package size={14} strokeWidth={1.8} className="mt-0.5 shrink-0 text-[var(--text-muted)]" />
            <p className="text-[12.5px] leading-relaxed text-[var(--text-muted)]">
              Pré-visualização web — a verificação real só está disponível na aplicação Electron instalada.
            </p>
          </div>
        )}

        <AnimatePresence>
          {status && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3.5"
            >
              <UpdaterStatusView status={status} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

/* ─── Quick stats ───────────────────────────────────────────────────────── */

function QuickStats() {
  const totalEntries = CHANGELOG.reduce((acc, v) => acc + v.entries.length, 0);
  const securityCount = CHANGELOG.reduce(
    (acc, v) => acc + v.entries.filter((e) => e.type === "security").length,
    0
  );

  const stats = [
    {
      label: "Versão atual",
      value: `v${CURRENT_VERSION}`,
      icon: <Info size={13} strokeWidth={1.8} />,
    },
    {
      label: "Releases",
      value: String(CHANGELOG.length),
      icon: <Package size={13} strokeWidth={1.8} />,
    },
    {
      label: "Alterações",
      value: String(totalEntries),
      icon: <GitBranch size={13} strokeWidth={1.8} />,
    },
    {
      label: "Segurança",
      value: String(securityCount),
      icon: <ShieldCheck size={13} strokeWidth={1.8} />,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="grid grid-cols-4 gap-3"
    >
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[var(--text-muted)]">{s.icon}</span>
            <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)] font-semibold">
              {s.label}
            </span>
          </div>
          <p className="text-[18px] font-semibold text-[var(--text)] tabular-nums tracking-tight">
            {s.value}
          </p>
        </div>
      ))}
    </motion.div>
  );
}

/* ─── Changelog ─────────────────────────────────────────────────────────── */

function ChangelogSection() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ChangeType | "all">("all");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return CHANGELOG.map((version) => ({
      ...version,
      entries: version.entries.filter((entry) => {
        const matchesQuery =
          !normalized ||
          entry.description.toLowerCase().includes(normalized) ||
          entry.category.toLowerCase().includes(normalized);
        const matchesType = typeFilter === "all" || entry.type === typeFilter;
        return matchesQuery && matchesType;
      }),
    })).filter((version) => version.entries.length > 0);
  }, [query, typeFilter]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
    >
      <div className="flex items-start gap-3 px-6 pt-5 pb-4 border-b border-[var(--border)]">
        <div className="h-9 w-9 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0">
          <GitBranch size={16} strokeWidth={1.8} className="text-[var(--text)]" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[14.5px] font-medium text-[var(--text)]">Histórico de alterações</h2>
          <p className="mt-0.5 text-[12.5px] text-[var(--text-faint)]">
            Cada categoria · data, hora e o que mudou exatamente
          </p>
        </div>
      </div>

      <div className="px-6 py-5">
        {/* Filters */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center mb-6">
          <div className="relative min-w-0 flex-1">
            <Search
              size={13}
              strokeWidth={1.8}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <Input
              value={query}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
              placeholder="Pesquisar por categoria ou descrição…"
              className="h-9 pl-8 text-[13px]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((filter) => {
              const active = typeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  onClick={() => setTypeFilter(filter.id)}
                  className={`relative h-8 px-3 rounded-lg text-[12.5px] font-medium transition-all duration-150 ${
                    active
                      ? "text-[var(--text)]"
                      : "text-[var(--text-secondary)] border border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--border-hover)]"
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="changelog-filter"
                      className="absolute inset-0 rounded-lg border border-[var(--accent-line)]"
                      style={{ background: "var(--accent-soft)" }}
                      transition={{ type: "spring", stiffness: 480, damping: 36 }}
                    />
                  )}
                  <span className="relative z-10">{filter.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-8">
          {filtered.map((version, index) => (
            <article key={version.version} className="relative pl-7">
              {/* Bolinha branca e pequena */}
              <div
                className="absolute left-[1px] top-2 h-2 w-2 rounded-full"
                style={{ background: "#FFFFFF" }}
              />

              {/* Linha vertical */}
              {index < filtered.length - 1 && (
                <div className="absolute left-[4.5px] top-5 bottom-[-32px] w-px bg-[var(--border)]" />
              )}

              <header className="mb-3 flex flex-wrap items-center gap-2.5">
                <span
                  className="h-6 px-2.5 rounded-lg text-[11.5px] font-medium tabular-nums
                             bg-[var(--accent-soft)] border border-[var(--accent-line)] text-[var(--text)]"
                >
                  v{version.version}
                </span>
                <h3 className="text-[14px] font-medium text-[var(--text)]">{version.title}</h3>
                <time className="flex items-center gap-1 text-[12px] text-[var(--text-muted)]">
                  <Calendar size={11} strokeWidth={1.8} />
                  {formatDateTime(version.date)}
                </time>
              </header>

              <ul className="overflow-hidden rounded-xl border border-[var(--border)] divide-y divide-[var(--border)]">
                {version.entries.map((entry, i) => {
                  const meta = TYPE_META[entry.type];
                  return (
                    <li
                      key={`${version.version}-${entry.type}-${entry.category}-${i}`}
                      className="flex items-start gap-3 px-4 py-3.5 bg-[var(--surface-2)]/50
                                 hover:bg-[var(--surface-2)] transition-colors duration-150"
                    >
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                        style={{
                          background: `color-mix(in srgb, ${meta.color} 14%, transparent)`,
                          color: meta.color,
                        }}
                      >
                        {meta.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span
                            className="h-5 px-2 rounded text-[11px] font-medium
                                       bg-[var(--surface-3)] text-[var(--text-secondary)]"
                          >
                            {entry.category}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                          {entry.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}

          {filtered.length === 0 && (
            <div className="rounded-xl border border-dashed border-[var(--border)] px-6 py-12 text-center">
              <Search
                size={22}
                strokeWidth={1.5}
                className="mx-auto mb-2.5 text-[var(--text-faint)]"
              />
              <p className="text-[13.5px] text-[var(--text-muted)]">
                Nenhuma alteração encontrada para este filtro.
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}

/* ─── Page ──────────────────────────────────────────────────────────────── */

export function UpdatesPage() {
  return (
    <div className="mx-auto w-full max-w-4xl flex flex-col gap-5 pb-12">
      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="px-0.5"
      >
        <h1 className="text-[18px] font-semibold tracking-tight text-[var(--text)]">
          Atualizações
        </h1>
        <p className="mt-1 text-[13px] text-[var(--text-muted)]">
          Verificar novas versões e consultar o histórico interno
        </p>
      </motion.header>

      <QuickStats />
      <ExternalUpdateSection />
      <ChangelogSection />
    </div>
  );
}