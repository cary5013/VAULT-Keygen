import { copyToClipboard } from "@/lib/clipboard";
import { useEffect, useState } from "react";
import { Copy, RefreshCw, Dice5 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Toggle, Slider, Input } from "@/components/ui/Controls";
import {
  DEFAULT_PASSPHRASE_OPTIONS, generatePassphrase, generateDicewareRoll, type PassphraseOptions
} from "@/lib/crypto/passphrase";
import { analyzeStrength } from "@/lib/crypto/strength";
import { useHistoryStore } from "@/store/useHistoryStore";
import { useAppStore } from "@/store/useAppStore";

export function PassphraseGenerator() {
  const [opts, setOpts] = useState<PassphraseOptions>(DEFAULT_PASSPHRASE_OPTIONS);
  const [phrase, setPhrase] = useState("");
  const [roll, setRoll] = useState("");
  const [copied, setCopied] = useState(false);
  const [isRolling, setIsRolling] = useState(false);

  const addHistory = useHistoryStore((s) => s.add);
  const incrementPasswords = useAppStore((s) => s.incrementPasswords);

  const regenerate = () => {
    const p = generatePassphrase(opts);
    setPhrase(p);
    addHistory(p, "passphrase");
    incrementPasswords();
  };

  useEffect(() => {
    regenerate();
  }, [opts.wordCount, opts.language, opts.separator, opts.capitalize, opts.includeNumber, opts.includeSymbol]); // eslint-disable-line

  const copy = async (v: string) => {
    await copyToClipboard(v);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const handleRoll = () => {
    setIsRolling(true);
    setTimeout(() => {
      setRoll(generateDicewareRoll());
      setIsRolling(false);
    }, 420);
  };

  const strength = analyzeStrength(phrase);

  const strengthColor =
    strength.score >= 4 ? "var(--success)" :
    strength.score >= 3 ? "var(--accent-2)" :
    strength.score >= 2 ? "var(--warning)" : "var(--danger)";

  return (
    <div className="grid grid-cols-12 gap-5 h-full">

      {/* LEFT — Main */}
      <div className="col-span-8 flex flex-col gap-5">

        {/* Hero Passphrase Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent pointer-events-none" />

          <div className="relative p-7">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full" style={{ background: strengthColor }} />
                <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)] font-semibold">
                  Passphrase gerada
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-[11px] text-[var(--text-muted)]">{strength.label}</span>
                <div className="h-1.5 w-16 rounded-full bg-[var(--surface-3)] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    initial={false}
                    animate={{ width: `${(strength.score / 4) * 100}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    style={{ background: strengthColor }}
                  />
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={phrase}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="font-mono text-[20px] leading-snug tracking-tight text-[var(--text)] break-all select-all mb-6"
              >
                {phrase || "—"}
              </motion.p>
            </AnimatePresence>

            <div className="flex items-center gap-3 mb-5">
              <button
                onClick={() => copy(phrase)}
                className="flex-1 h-11 rounded-xl flex items-center justify-center gap-2.5
                           bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-[13.5px]
                           hover:bg-[var(--accent-hover)] active:scale-[0.98]
                           transition-all duration-150"
              >
                <Copy size={15} strokeWidth={2} />
                {copied ? "Copiado" : "Copiar passphrase"}
              </button>
              <button
                onClick={regenerate}
                className="h-11 w-11 rounded-xl flex items-center justify-center
                           border border-[var(--border)] bg-[var(--surface-2)]
                           text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-hover)]
                           active:scale-[0.96] transition-all duration-150"
              >
                <RefreshCw size={16} strokeWidth={1.8} />
              </button>
            </div>

            <div className="flex items-center gap-4 text-[12px] text-[var(--text-muted)]">
              <span>
                Entropia:{" "}
                <span className="text-[var(--text)] font-mono tabular-nums">
                  {strength.entropyBits} bits
                </span>
              </span>
              <span className="h-3 w-px bg-[var(--border)]" />
              <span>
                Quebra offline:{" "}
                <span className="text-[var(--text)]">{strength.crackTimeOffline}</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Controls */}
        <div className="grid grid-cols-2 gap-5">

          {/* Word count + Language + Separator */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold">
                Número de palavras
              </span>
              <span className="text-[20px] font-mono tabular-nums text-[var(--text)] leading-none">
                {opts.wordCount}
              </span>
            </div>
            <Slider
              value={opts.wordCount}
              min={3}
              max={12}
              onChange={(v) => setOpts((o) => ({ ...o, wordCount: v }))}
            />

            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-3">
                Idioma
              </p>
              <div className="flex gap-2">
                {(["pt", "en"] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setOpts((o) => ({ ...o, language: lang }))}
                    className={`h-8 px-4 rounded-lg text-[12.5px] font-medium border transition-all duration-150 ${
                      opts.language === lang
                        ? "bg-[var(--accent-soft)] border-[var(--accent-line)] text-[var(--text)]"
                        : "border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-hover)]"
                    }`}
                  >
                    {lang === "pt" ? "Português" : "English"}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-2.5">
                Separador
              </p>
              <Input
                value={opts.separator}
                onChange={(e) => setOpts((o) => ({ ...o, separator: e.target.value }))}
                className="w-24 h-8 text-center"
                maxLength={3}
              />
            </div>
          </motion.div>

          {/* Options */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-4">
              Opções
            </p>
            <div className="space-y-3.5">
              <Toggle
                label="Capitalizar palavras"
                checked={opts.capitalize}
                onChange={(v) => setOpts((o) => ({ ...o, capitalize: v }))}
              />
              <Toggle
                label="Incluir número"
                checked={opts.includeNumber}
                onChange={(v) => setOpts((o) => ({ ...o, includeNumber: v }))}
              />
              <Toggle
                label="Incluir símbolo"
                checked={opts.includeSymbol}
                onChange={(v) => setOpts((o) => ({ ...o, includeSymbol: v }))}
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* RIGHT — Diceware */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="col-span-4"
      >
        <div className="h-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] flex flex-col overflow-hidden">
          <div className="px-5 pt-5 pb-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="h-7 w-7 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
                <Dice5 size={14} strokeWidth={1.8} className="text-[var(--text)]" />
              </div>
              <h3 className="text-[14px] font-medium text-[var(--text)]">Diceware clássico</h3>
            </div>
            <p className="text-[12px] text-[var(--text-faint)] leading-relaxed mt-2">
              Gera a sequência numérica tradicional de 5 dígitos para consultar listas físicas.
            </p>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-5 py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={roll || "empty"}
                initial={{ opacity: 0, scale: 0.92, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.04, filter: "blur(4px)" }}
                transition={{ duration: 0.28 }}
                className="font-mono text-[28px] tracking-[0.18em] text-[var(--text)] text-center tabular-nums"
              >
                {isRolling ? "·····" : (roll || "— — — — —")}
              </motion.div>
            </AnimatePresence>

            <p className="text-[11px] text-[var(--text-faint)] mt-3 tracking-wide">
              5 dados · 1–6
            </p>
          </div>

          <div className="px-5 pb-5">
            <button
              onClick={handleRoll}
              disabled={isRolling}
              className="w-full h-11 rounded-xl flex items-center justify-center gap-2.5
                         bg-[var(--surface-2)] border border-[var(--border)]
                         text-[var(--text)] font-medium text-[13.5px]
                         hover:border-[var(--border-hover)] hover:bg-[var(--surface-3)]
                         active:scale-[0.98] disabled:opacity-60
                         transition-all duration-150"
            >
              <motion.div
                animate={isRolling ? { rotate: 360 } : { rotate: 0 }}
                transition={isRolling ? { duration: 0.4, ease: "easeInOut" } : {}}
              >
                <Dice5 size={15} strokeWidth={1.8} />
              </motion.div>
              {isRolling ? "A lançar…" : "Lançar dados"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}