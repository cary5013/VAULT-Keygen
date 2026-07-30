import { useRef, useState } from "react";
import { Download, Upload, CheckCircle2, XCircle, ShieldCheck, FileCog } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Toggle, Slider, Input } from "@/components/ui/Controls";

export interface PasswordPolicy {
  name: string;
  minLength: number;
  maxLength: number;
  requireUpper: boolean;
  requireLower: boolean;
  requireDigit: boolean;
  requireSymbol: boolean;
  forbidRepeats: boolean;
  forbidCommonPatterns: boolean;
  minEntropyBits: number;
}

const TEMPLATES: PasswordPolicy[] = [
  { name: "Padrão VAULT", minLength: 12, maxLength: 64, requireUpper: true, requireLower: true, requireDigit: true, requireSymbol: false, forbidRepeats: true, forbidCommonPatterns: true, minEntropyBits: 60 },
  { name: "NIST 800-63B", minLength: 8, maxLength: 128, requireUpper: false, requireLower: false, requireDigit: false, requireSymbol: false, forbidRepeats: false, forbidCommonPatterns: true, minEntropyBits: 40 },
  { name: "Corporativa Rígida", minLength: 14, maxLength: 64, requireUpper: true, requireLower: true, requireDigit: true, requireSymbol: true, forbidRepeats: true, forbidCommonPatterns: true, minEntropyBits: 80 },
  { name: "Alta Segurança", minLength: 20, maxLength: 128, requireUpper: true, requireLower: true, requireDigit: true, requireSymbol: true, forbidRepeats: true, forbidCommonPatterns: true, minEntropyBits: 100 }
];

function evaluatePolicy(policy: PasswordPolicy, password: string): { rule: string; passed: boolean }[] {
  const entropy = password.length * Math.log2(
    ((policy.requireLower || /[a-z]/.test(password)) ? 26 : 0) +
    (/[A-Z]/.test(password) ? 26 : 0) +
    (/[0-9]/.test(password) ? 10 : 0) +
    (/[^a-zA-Z0-9]/.test(password) ? 33 : 0) || 1
  );

  return [
    { rule: `Comprimento mínimo (${policy.minLength})`, passed: password.length >= policy.minLength },
    { rule: `Comprimento máximo (${policy.maxLength})`, passed: password.length <= policy.maxLength },
    { rule: "Contém maiúsculas", passed: !policy.requireUpper || /[A-Z]/.test(password) },
    { rule: "Contém minúsculas", passed: !policy.requireLower || /[a-z]/.test(password) },
    { rule: "Contém números", passed: !policy.requireDigit || /[0-9]/.test(password) },
    { rule: "Contém símbolos", passed: !policy.requireSymbol || /[^a-zA-Z0-9]/.test(password) },
    { rule: "Sem repetições óbvias (aaa, 111)", passed: !policy.forbidRepeats || !/(.)\1{2,}/.test(password) },
    { rule: "Sem padrões comuns (123, qwerty, password)", passed: !policy.forbidCommonPatterns || !/123|qwerty|password|admin/i.test(password) },
    { rule: `Entropia mínima (${policy.minEntropyBits} bits)`, passed: entropy >= policy.minEntropyBits }
  ];
}

export function PolicyBuilder() {
  const [policy, setPolicy] = useState<PasswordPolicy>(TEMPLATES[0]);
  const [testPassword, setTestPassword] = useState("");
  const importRef = useRef<HTMLInputElement>(null);

  const results = evaluatePolicy(policy, testPassword);
  const allPassed = testPassword.length > 0 && results.every((r) => r.passed);
  const passedCount = results.filter((r) => r.passed).length;

  const exportPolicy = () => {
    const blob = new Blob([JSON.stringify(policy, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${policy.name.toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importPolicy = async (file: File) => {
    const text = await file.text();
    try {
      const parsed = JSON.parse(text) as PasswordPolicy;
      setPolicy(parsed);
    } catch {
      /* formato inválido */
    }
  };

  return (
    <div className="grid grid-cols-12 gap-5 h-full">

      {/* LEFT */}
      <div className="col-span-8 flex flex-col gap-5">

        {/* Templates + Export/Import */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
                <FileCog size={14} strokeWidth={1.8} className="text-[var(--text)]" />
              </div>
              <div>
                <p className="text-[13.5px] font-medium text-[var(--text)]">Modelo de política</p>
                <p className="text-[11.5px] text-[var(--text-faint)]">Comece a partir de um template ou personalize</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={exportPolicy}
                className="h-8 px-3 rounded-lg flex items-center gap-1.5 text-[12.5px] font-medium
                           border border-[var(--border)] bg-[var(--surface-2)]
                           text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-hover)]
                           transition-all duration-150"
              >
                <Download size={13} strokeWidth={1.8} />
                Exportar
              </button>
              <button
                onClick={() => importRef.current?.click()}
                className="h-8 px-3 rounded-lg flex items-center gap-1.5 text-[12.5px] font-medium
                           border border-[var(--border)] bg-[var(--surface-2)]
                           text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-hover)]
                           transition-all duration-150"
              >
                <Upload size={13} strokeWidth={1.8} />
                Importar
              </button>
              <input
                ref={importRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && importPolicy(e.target.files[0])}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {TEMPLATES.map((t) => {
              const active = policy.name === t.name;
              return (
                <button
                  key={t.name}
                  onClick={() => setPolicy(t)}
                  className={`relative h-8 px-3.5 rounded-lg text-[12.5px] font-medium transition-all duration-150 ${
                    active
                      ? "text-[var(--text)]"
                      : "text-[var(--text-secondary)] border border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--border-hover)]"
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="policy-template"
                      className="absolute inset-0 rounded-lg border border-[var(--accent-line)]"
                      style={{ background: "var(--accent-soft)" }}
                      transition={{ type: "spring", stiffness: 480, damping: 36 }}
                    />
                  )}
                  <span className="relative z-10">{t.name}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Policy Settings */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-6"
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-2.5">
              Nome da política
            </p>
            <Input
              value={policy.name}
              onChange={(e) => setPolicy((p) => ({ ...p, name: e.target.value }))}
              placeholder="Nome da política"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[13px] text-[var(--text-secondary)]">Comprimento mínimo</span>
              <span className="text-[13.5px] font-mono tabular-nums text-[var(--text)]">{policy.minLength}</span>
            </div>
            <Slider
              value={policy.minLength}
              min={4}
              max={64}
              onChange={(v) => setPolicy((p) => ({ ...p, minLength: v }))}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[13px] text-[var(--text-secondary)]">Comprimento máximo</span>
              <span className="text-[13.5px] font-mono tabular-nums text-[var(--text)]">{policy.maxLength}</span>
            </div>
            <Slider
              value={policy.maxLength}
              min={8}
              max={256}
              onChange={(v) => setPolicy((p) => ({ ...p, maxLength: v }))}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[13px] text-[var(--text-secondary)]">Entropia mínima</span>
              <span className="text-[13.5px] font-mono tabular-nums text-[var(--text)]">{policy.minEntropyBits} bits</span>
            </div>
            <Slider
              value={policy.minEntropyBits}
              min={20}
              max={128}
              onChange={(v) => setPolicy((p) => ({ ...p, minEntropyBits: v }))}
            />
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-3.5">
              Requisitos
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3.5">
              <Toggle label="Exigir maiúsculas" checked={policy.requireUpper} onChange={(v) => setPolicy((p) => ({ ...p, requireUpper: v }))} />
              <Toggle label="Exigir minúsculas" checked={policy.requireLower} onChange={(v) => setPolicy((p) => ({ ...p, requireLower: v }))} />
              <Toggle label="Exigir números" checked={policy.requireDigit} onChange={(v) => setPolicy((p) => ({ ...p, requireDigit: v }))} />
              <Toggle label="Exigir símbolos" checked={policy.requireSymbol} onChange={(v) => setPolicy((p) => ({ ...p, requireSymbol: v }))} />
              <Toggle label="Proibir repetições" checked={policy.forbidRepeats} onChange={(v) => setPolicy((p) => ({ ...p, forbidRepeats: v }))} />
              <Toggle label="Proibir padrões comuns" checked={policy.forbidCommonPatterns} onChange={(v) => setPolicy((p) => ({ ...p, forbidCommonPatterns: v }))} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* RIGHT — Tester */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="col-span-4"
      >
        <div className="h-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] flex flex-col overflow-hidden">
          <div className="px-5 pt-5 pb-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-2.5 mb-1">
              <ShieldCheck size={15} strokeWidth={1.8} className="text-[var(--text)]" />
              <h3 className="text-[14px] font-medium text-[var(--text)]">Testar política</h3>
            </div>
            <p className="text-[12px] text-[var(--text-faint)]">
              {testPassword ? `${passedCount}/${results.length} regras cumpridas` : "Escreva uma password para validar"}
            </p>
          </div>

          <div className="px-5 pt-4 pb-3">
            <Input
              value={testPassword}
              onChange={(e) => setTestPassword(e.target.value)}
              placeholder="Password de teste…"
              className="font-mono h-10"
            />
          </div>

          <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-1.5">
            {results.map((r, i) => (
              <motion.div
                key={r.rule}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + i * 0.03 }}
                className="flex items-center gap-2.5 py-1.5"
              >
                {r.passed ? (
                  <CheckCircle2 size={14} strokeWidth={1.8} className="text-[var(--success)] shrink-0" />
                ) : (
                  <XCircle size={14} strokeWidth={1.8} className="text-[var(--text-faint)] shrink-0" />
                )}
                <span className={`text-[12.5px] ${r.passed ? "text-[var(--text)]" : "text-[var(--text-muted)]"}`}>
                  {r.rule}
                </span>
              </motion.div>
            ))}
          </div>

          <AnimatePresence>
            {testPassword.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="px-5 pb-5"
              >
                <div
                  className={`h-11 rounded-xl flex items-center justify-center text-[13.5px] font-medium transition-colors duration-200 ${
                    allPassed
                      ? "bg-[var(--success)] text-[#030303]"
                      : "bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-secondary)]"
                  }`}
                >
                  {allPassed ? "✓ Conforme com a política" : "Não conforme"}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}