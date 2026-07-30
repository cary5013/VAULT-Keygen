import { copyToClipboard } from "@/lib/clipboard";
import { useEffect, useState } from "react";
import { Copy, Trash2, Lock, Timer, Check, ClipboardList } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/Controls";
import { useVaultStore } from "@/store/useVaultStore";

type TtlUnit = "seconds" | "minutes" | "years";

const UNIT_LABELS: Record<TtlUnit, string> = {
  seconds: "seg",
  minutes: "min",
  years: "anos"
};

const UNIT_MAX: Record<TtlUnit, number> = {
  seconds: 2 * 365 * 24 * 60 * 60, // 2 anos em segundos
  minutes: 2 * 365 * 24 * 60,      // 2 anos em minutos
  years: 2
};

function toSeconds(value: number, unit: TtlUnit): number {
  if (unit === "seconds") return value;
  if (unit === "minutes") return value * 60;
  return value * 365 * 24 * 60 * 60; // anos → segundos (aprox)
}

export function ClipboardManager() {
  const { clipboardHistory, pushClipboard, clearClipboard } = useVaultStore();
  const [entry, setEntry] = useState("");
  const [ttl, setTtl] = useState(30);
  const [unit, setUnit] = useState<TtlUnit>("seconds");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [, forceTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => forceTick((n) => n + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  // Quando muda a unidade, ajusta o valor para não ultrapassar o máximo
  const handleUnitChange = (next: TtlUnit) => {
    setUnit(next);
    setTtl((prev) => Math.min(prev, UNIT_MAX[next]));
  };

  const handleTtlChange = (raw: number) => {
    const clamped = Math.max(0, Math.min(raw, UNIT_MAX[unit]));
    setTtl(clamped);
  };

  const add = () => {
    if (!entry.trim()) return;
    const seconds = ttl > 0 ? toSeconds(ttl, unit) : null;
    pushClipboard(entry, seconds);
    setEntry("");
  };

  const copy = async (id: string, value: string) => {
    await copyToClipboard(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1200);
  };

  const timeLeft = (expiresAt: number | null) => {
    if (!expiresAt) return null;
    return Math.max(0, Math.round((expiresAt - Date.now()) / 1000));
  };

  const formatRemaining = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
    if (seconds < 86400) {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      return `${h}h ${m}m`;
    }
    const d = Math.floor(seconds / 86400);
    return `${d}d`;
  };

  const active = clipboardHistory.filter((e) => !e.expiresAt || timeLeft(e.expiresAt)! > 0);

  return (
    <div className="flex flex-col gap-5 h-full max-w-3xl mx-auto">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-5"
      >
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
            <ClipboardList size={16} strokeWidth={1.8} className="text-[var(--text)]" />
          </div>
          <div>
            <h2 className="text-[15px] font-medium text-[var(--text)]">Clipboard</h2>
            <p className="text-[12.5px] text-[var(--text-faint)] mt-0.5">
              Entradas temporárias com expiração automática
            </p>
          </div>
        </div>
      </motion.div>

      {/* Add Entry */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
      >
        <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-3">
          Nova entrada
        </p>

        <div className="flex items-center gap-3">
          <Input
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            placeholder="Adicionar texto ao clipboard…"
            className="flex-1 h-11"
          />

          {/* TTL + Unit */}
          <div className="flex items-center gap-0 shrink-0 h-11 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] overflow-hidden">
            <div className="flex items-center gap-2 px-3">
              <Timer size={14} strokeWidth={1.8} className="text-[var(--text-muted)]" />
              <input
                type="number"
                value={ttl}
                onChange={(e) => handleTtlChange(Number(e.target.value))}
                min={0}
                max={UNIT_MAX[unit]}
                className="w-20 bg-transparent text-center text-[13.5px] text-[var(--text)] font-mono outline-none tabular-nums"
              />
            </div>

            <div className="h-full w-px bg-[var(--border)]" />

            <div className="flex h-full">
              {(["seconds", "minutes", "years"] as TtlUnit[]).map((u) => (
                <button
                  key={u}
                  onClick={() => handleUnitChange(u)}
                  className={`h-full px-3 text-[12px] font-medium transition-all duration-150 ${
                    unit === u
                      ? "bg-[var(--accent-soft)] text-[var(--text)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-white/[0.03]"
                  }`}
                >
                  {UNIT_LABELS[u]}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={add}
            disabled={!entry.trim()}
            className="h-11 px-5 rounded-xl flex items-center justify-center
                       bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-[13.5px]
                       hover:bg-[var(--accent-hover)] active:scale-[0.98]
                       disabled:opacity-40 disabled:pointer-events-none
                       transition-all duration-150"
          >
            Guardar
          </button>
        </div>
      </motion.div>

      {/* History Header */}
      <div className="flex items-center justify-between px-1">
        <p className="text-[13px] font-medium text-[var(--text)]">
          Histórico
          <span className="ml-2 text-[12px] text-[var(--text-muted)] font-normal tabular-nums">
            {active.length}
          </span>
        </p>

        {active.length > 0 && (
          <button
            onClick={clearClipboard}
            className="h-8 px-3 rounded-lg flex items-center gap-1.5 text-[12.5px] font-medium
                       text-[var(--danger)] hover:bg-[var(--danger-soft)]
                       transition-all duration-150"
          >
            <Trash2 size={13} strokeWidth={1.8} />
            Limpar tudo
          </button>
        )}
      </div>

      {/* Entries */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pb-2">
        <AnimatePresence mode="popLayout">
          {active.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-12 flex flex-col items-center justify-center"
            >
              <div className="h-11 w-11 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center mb-3">
                <Lock size={18} strokeWidth={1.8} className="text-[var(--text-muted)]" />
              </div>
              <p className="text-[13.5px] text-[var(--text-muted)]">Sem entradas guardadas</p>
              <p className="text-[12px] text-[var(--text-faint)] mt-1">
                Adicione texto acima para começar
              </p>
            </motion.div>
          )}

          {active.map((e, i) => {
            const remaining = timeLeft(e.expiresAt);
            return (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20, scale: 0.96 }}
                transition={{ duration: 0.25, delay: i * 0.03 }}
                layout
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-center gap-3
                           hover:border-[var(--border-hover)] transition-colors duration-150 group"
              >
                <span className="flex-1 font-mono text-[13.5px] text-[var(--text)] truncate tracking-tight">
                  {e.value}
                </span>

                {remaining !== null && (
                  <span className="text-[11.5px] text-[var(--text-muted)] tabular-nums shrink-0 flex items-center gap-1.5">
                    <Timer size={11} strokeWidth={1.8} />
                    {formatRemaining(remaining)}
                  </span>
                )}

                <button
                  onClick={() => copy(e.id, e.value)}
                  className="h-8 w-8 rounded-lg flex items-center justify-center
                             border border-[var(--border)] bg-[var(--surface-2)]
                             text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--border-hover)]
                             active:scale-[0.94] transition-all duration-150"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copiedId === e.id ? (
                      <motion.span
                        key="check"
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Check size={13} strokeWidth={2.4} className="text-[var(--success)]" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="copy"
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Copy size={13} strokeWidth={1.8} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}