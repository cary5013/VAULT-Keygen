import { useMemo, useState } from "react";
import { Eye, EyeOff, ShieldCheck, Zap, Clock, Lightbulb } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { analyzeStrength, evolutionSteps } from "@/lib/crypto/strength";
import { clsx } from "@/lib/clsx";

export function PasswordStrength() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(true);
  const strength = useMemo(() => analyzeStrength(password), [password]);
  const evolution = useMemo(() => evolutionSteps(password || "senha"), [password]);

  const strengthColor =
    strength.score >= 4 ? "var(--success)" :
    strength.score >= 3 ? "var(--accent-2)" :
    strength.score >= 2 ? "var(--warning)" : "var(--danger)";

  return (
    <div className="grid grid-cols-12 gap-5 h-full">

      {/* LEFT */}
      <div className="col-span-8 flex flex-col gap-5">

        {/* Input + Score */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.025] to-transparent pointer-events-none" />

          <div className="relative p-7">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-1.5 w-1.5 rounded-full" style={{ background: strengthColor }} />
              <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)] font-semibold">
                Análise de força
              </span>
            </div>

            <div className="relative mb-6">
              <input
                type={visible ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Escreva ou cole uma password…"
                className="w-full h-14 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]
                           px-4 pr-12 text-[16px] font-mono text-[var(--text)]
                           placeholder:text-[var(--text-faint)]
                           focus:outline-none focus:border-[var(--border-hover)]
                           transition-colors duration-150"
              />
              <button
                onClick={() => setVisible((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2
                           h-8 w-8 rounded-lg flex items-center justify-center
                           text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-white/[0.04]
                           transition-all duration-150"
              >
                {visible ? <EyeOff size={16} strokeWidth={1.8} /> : <Eye size={16} strokeWidth={1.8} />}
              </button>
            </div>

            {/* Score bars */}
            <div className="flex gap-1.5 mb-4">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="h-1.5 flex-1 rounded-full bg-[var(--surface-3)] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    initial={false}
                    animate={{
                      width: i <= strength.score ? "100%" : "0%",
                      background: i <= strength.score ? strengthColor : "transparent"
                    }}
                    transition={{ duration: 0.4, delay: i * 0.04, ease: "easeOut" }}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={15} strokeWidth={1.8} style={{ color: strengthColor }} />
                <span className="text-[14.5px] font-medium text-[var(--text)]">
                  {strength.label}
                </span>
              </div>
              <span className="h-3.5 w-px bg-[var(--border)]" />
              <span className="text-[13px] text-[var(--text-muted)]">
                <span className="font-mono tabular-nums text-[var(--text)]">{strength.entropyBits}</span> bits de entropia
              </span>
            </div>
          </div>
        </motion.div>

        {/* Crack times */}
        <div className="grid grid-cols-2 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="h-7 w-7 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
                <Clock size={13} strokeWidth={1.8} className="text-[var(--text-muted)]" />
              </div>
              <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold">
                Quebra offline
              </span>
            </div>
            <p className="text-[22px] font-semibold text-[var(--text)] tracking-tight">
              {strength.crackTimeOffline}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="h-7 w-7 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
                <Zap size={13} strokeWidth={1.8} className="text-[var(--text-muted)]" />
              </div>
              <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold">
                Quebra online
              </span>
            </div>
            <p className="text-[22px] font-semibold text-[var(--text)] tracking-tight">
              {strength.crackTimeOnline}
            </p>
          </motion.div>
        </div>

        {/* Suggestions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb size={14} strokeWidth={1.8} className="text-[var(--text-muted)]" />
            <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold">
              Sugestões
            </span>
          </div>

          {strength.suggestions.length > 0 ? (
            <ul className="space-y-2.5">
              {strength.suggestions.map((s, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 + i * 0.04 }}
                  className="flex items-start gap-2.5 text-[13.5px] text-[var(--text-secondary)]"
                >
                  <span className="mt-2 h-1 w-1 rounded-full bg-[var(--text-muted)] shrink-0" />
                  {s}
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-[13.5px] text-[var(--text-faint)]">
              Nenhuma sugestão — a password está forte.
            </p>
          )}
        </motion.div>
      </div>

      {/* RIGHT — Evolution */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="col-span-4"
      >
        <div className="h-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] flex flex-col overflow-hidden">
          <div className="px-5 pt-5 pb-4 border-b border-[var(--border)]">
            <h3 className="text-[14px] font-medium text-[var(--text)]">Password Evolution</h3>
            <p className="text-[12px] text-[var(--text-faint)] mt-1 leading-relaxed">
              Como pequenas alterações aumentam drasticamente a entropia.
            </p>
          </div>

          <div className="flex-1 px-5 py-5 space-y-5 overflow-y-auto">
            {evolution.map((step, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12.5px] text-[var(--text-secondary)]">{step.label}</span>
                  <span className="text-[12px] font-mono tabular-nums text-[var(--text)]">
                    {step.entropy} bits
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    initial={false}
                    animate={{ width: `${Math.min(100, (step.entropy / 120) * 100)}%` }}
                    transition={{ duration: 0.55, delay: i * 0.05, ease: "easeOut" }}
                    style={{ background: "var(--accent)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}