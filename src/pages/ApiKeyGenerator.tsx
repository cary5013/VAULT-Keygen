import { copyToClipboard } from "@/lib/clipboard";
import { useState } from "react";
import { Copy, RefreshCw, Check, KeyRound } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  generateJwtSecret, generateApiToken, generateOAuthSecret, generateSessionId,
  generateUUIDv4, generateGUID, generateLicenseKey, generateActivationKey, generateRandomHex,
  generateSaasSecretKey, generateSaasPublicKey, generateWebhookSecret
} from "@/lib/crypto/random";
import { useAppStore } from "@/store/useAppStore";

const GENERATORS: { key: string; label: string; desc: string; fn: () => string }[] = [
  { key: "jwt", label: "JWT Secret", desc: "512 bits · base64url", fn: () => generateJwtSecret() },
  { key: "token", label: "API Token", desc: "Prefixo vk_ · 256 bits", fn: () => generateApiToken() },
  { key: "sk_live", label: "Secret Key (live)", desc: "sk_live_… estilo SaaS", fn: () => generateSaasSecretKey("live") },
  { key: "sk_test", label: "Secret Key (test)", desc: "sk_test_… estilo SaaS", fn: () => generateSaasSecretKey("test") },
  { key: "pk_test", label: "Publishable Key (test)", desc: "pk_test_… estilo SaaS", fn: () => generateSaasPublicKey("test") },
  { key: "webhook", label: "Webhook Secret", desc: "whsec_… assinatura de eventos", fn: () => generateWebhookSecret() },
  { key: "oauth", label: "OAuth Secret", desc: "256 bits · base64url", fn: () => generateOAuthSecret() },
  { key: "session", label: "Session ID", desc: "192 bits · hex", fn: () => generateSessionId() },
  { key: "uuid", label: "UUID v4", desc: "RFC 4122", fn: () => generateUUIDv4() },
  { key: "guid", label: "GUID", desc: "Formato Windows", fn: () => generateGUID() },
  { key: "license", label: "License Key", desc: "XXXXX-XXXXX", fn: () => generateLicenseKey() },
  { key: "activation", label: "Activation Key", desc: "Formato curto", fn: () => generateActivationKey() },
  { key: "hex", label: "Random Hex", desc: "256 bits", fn: () => generateRandomHex(32) },
  { key: "base64", label: "Random Base64", desc: "256 bits", fn: () => generateApiToken(32) }
];

export function ApiKeyGenerator() {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(GENERATORS.map((g) => [g.key, g.fn()]))
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const incrementCodes = useAppStore((s) => s.incrementCodes);

  const regen = (key: string, fn: () => string) => {
    setValues((v) => ({ ...v, [key]: fn() }));
    incrementCodes();
    setCopiedKey(null);
  };

  const copy = async (key: string, value: string) => {
    await copyToClipboard(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  return (
    <div className="h-full flex flex-col gap-5">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-5"
      >
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
            <KeyRound size={16} strokeWidth={1.8} className="text-[var(--text)]" />
          </div>
          <div>
            <h2 className="text-[15px] font-medium text-[var(--text)]">API & Chaves</h2>
            <p className="text-[12.5px] text-[var(--text-faint)] mt-0.5">
              Secrets, tokens e identificadores prontos a usar
            </p>
          </div>
        </div>
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-4 flex-1 overflow-y-auto pb-1">
        {GENERATORS.map((g, index) => (
          <motion.div
            key={g.key}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: 0.04 + index * 0.025,
              ease: [0.22, 1, 0.36, 1]
            }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col"
          >
            {/* Card header */}
            <div className="px-5 pt-4 pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-[13.5px] font-medium text-[var(--text)] truncate">
                    {g.label}
                  </h3>
                  <p className="text-[11.5px] text-[var(--text-faint)] mt-0.5 truncate">
                    {g.desc}
                  </p>
                </div>
              </div>
            </div>

            {/* Value */}
            <div className="px-5 pb-3">
              <div className="h-11 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center px-3.5 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={values[g.key]}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="font-mono text-[12.5px] text-[var(--text)] truncate tracking-tight"
                  >
                    {values[g.key]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            {/* Actions */}
            <div className="px-5 pb-4 flex gap-2 mt-auto">
              <button
                onClick={() => copy(g.key, values[g.key])}
                className="flex-1 h-9 rounded-xl flex items-center justify-center gap-2
                           bg-[var(--accent)] text-[var(--accent-ink)] text-[12.5px] font-medium
                           hover:bg-[var(--accent-hover)] active:scale-[0.98]
                           transition-all duration-150"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {copiedKey === g.key ? (
                    <motion.span
                      key="check"
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.7, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="flex items-center gap-1.5"
                    >
                      <Check size={13} strokeWidth={2.4} />
                      Copiado
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.7, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="flex items-center gap-1.5"
                    >
                      <Copy size={13} strokeWidth={1.9} />
                      Copiar
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <button
                onClick={() => regen(g.key, g.fn)}
                className="h-9 w-9 rounded-xl flex items-center justify-center
                           border border-[var(--border)] bg-[var(--surface-2)]
                           text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-hover)]
                           active:scale-[0.95] transition-all duration-150"
              >
                <RefreshCw size={14} strokeWidth={1.8} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}