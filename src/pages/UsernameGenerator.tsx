import { copyToClipboard } from "@/lib/clipboard";
import { useState } from "react";
import { Copy, RefreshCw, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { generateUsernameBatch, type Platform } from "@/lib/crypto/username";
import { useAppStore } from "@/store/useAppStore";

const PLATFORMS: { id: Platform; label: string }[] = [
  { id: "discord", label: "Discord" },
  { id: "steam", label: "Steam" },
  { id: "github", label: "GitHub" },
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "kick", label: "Kick" },
  { id: "youtube", label: "YouTube" },
  { id: "twitch", label: "Twitch" },
  { id: "x", label: "X" }
];

export function UsernameGenerator() {
  const [platform, setPlatform] = useState<Platform>("discord");
  const [names, setNames] = useState<string[]>(() => generateUsernameBatch("discord"));
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const incrementCodes = useAppStore((s) => s.incrementCodes);

  const regenerate = (p: Platform = platform) => {
    setPlatform(p);
    setNames(generateUsernameBatch(p));
    incrementCodes(8);
    setCopiedIndex(null);
  };

  const copy = async (value: string, index: number) => {
    await copyToClipboard(value);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1200);
  };

  const currentLabel = PLATFORMS.find((p) => p.id === platform)?.label ?? platform;

  return (
    <div className="flex flex-col gap-5 h-full">

      {/* Platform Selector */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
      >
        <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-3.5">
          Plataforma
        </p>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => {
            const active = platform === p.id;
            return (
              <button
                key={p.id}
                onClick={() => regenerate(p.id)}
                className={`relative h-9 px-4 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                  active
                    ? "text-[var(--text)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text)] border border-[var(--border)] hover:border-[var(--border-hover)]"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="platform-active"
                    className="absolute inset-0 rounded-xl border border-[var(--accent-line)]"
                    style={{ background: "var(--accent-soft)" }}
                    transition={{ type: "spring", stiffness: 480, damping: 36 }}
                  />
                )}
                <span className="relative z-10">{p.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Results */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
          <div>
            <h3 className="text-[14px] font-medium text-[var(--text)]">
              Sugestões para {currentLabel}
            </h3>
            <p className="text-[12px] text-[var(--text-faint)] mt-0.5">
              Clique para copiar · {names.length} usernames
            </p>
          </div>

          <button
            onClick={() => regenerate()}
            className="h-9 px-3.5 rounded-xl flex items-center gap-2
                       border border-[var(--border)] bg-[var(--surface-2)]
                       text-[var(--text-secondary)] text-[13px] font-medium
                       hover:text-[var(--text)] hover:border-[var(--border-hover)]
                       active:scale-[0.97] transition-all duration-150"
          >
            <RefreshCw size={14} strokeWidth={1.8} />
            Gerar novos
          </button>
        </div>

        <div className="flex-1 p-5 overflow-y-auto">
          <AnimatePresence mode="popLayout">
            <div className="grid grid-cols-2 gap-3">
              {names.map((name, i) => (
                <motion.button
                  key={`${platform}-${name}-${i}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22, delay: i * 0.03 }}
                  onClick={() => copy(name, i)}
                  className="group relative flex items-center justify-between px-4 h-12 rounded-xl
                             bg-[var(--surface-2)] border border-transparent
                             hover:border-[var(--border)] hover:bg-[var(--surface-3)]
                             active:scale-[0.985] transition-all duration-150"
                >
                  <span className="font-mono text-[14px] text-[var(--text)] tracking-tight truncate pr-3">
                    {name}
                  </span>

                  <span className="flex items-center justify-center h-7 w-7 rounded-lg
                                   text-[var(--text-muted)] group-hover:text-[var(--text)]
                                   transition-colors duration-150">
                    <AnimatePresence mode="wait" initial={false}>
                      {copiedIndex === i ? (
                        <motion.span
                          key="check"
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.6, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                        >
                          <Check size={14} strokeWidth={2.2} className="text-[var(--success)]" />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.6, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                        >
                          <Copy size={14} strokeWidth={1.8} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </motion.button>
              ))}
            </div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}