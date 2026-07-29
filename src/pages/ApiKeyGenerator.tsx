import { copyToClipboard } from "@/lib/clipboard";
import { useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  generateJwtSecret, generateApiToken, generateOAuthSecret, generateSessionId,
  generateUUIDv4, generateGUID, generateLicenseKey, generateActivationKey, generateRandomHex,
  generateSaasSecretKey, generateSaasPublicKey, generateWebhookSecret
} from "@/lib/crypto/random";
import { useAppStore } from "@/store/useAppStore";

const GENERATORS: { key: string; label: string; desc: string; fn: () => string }[] = [
  { key: "jwt", label: "JWT Secret", desc: "512 bits, base64url", fn: () => generateJwtSecret() },
  { key: "token", label: "API Token", desc: "Prefixo vk_, 256 bits", fn: () => generateApiToken() },
  { key: "sk_live", label: "Secret Key (live)", desc: "Formato sk_live_… estilo SaaS", fn: () => generateSaasSecretKey("live") },
  { key: "sk_test", label: "Secret Key (test)", desc: "Formato sk_test_… estilo SaaS", fn: () => generateSaasSecretKey("test") },
  { key: "pk_test", label: "Publishable Key (test)", desc: "Formato pk_test_… estilo SaaS", fn: () => generateSaasPublicKey("test") },
  { key: "webhook", label: "Webhook Secret", desc: "Formato whsec_… para assinatura de eventos", fn: () => generateWebhookSecret() },
  { key: "oauth", label: "OAuth Secret", desc: "256 bits, base64url", fn: () => generateOAuthSecret() },
  { key: "session", label: "Session ID", desc: "192 bits, hex", fn: () => generateSessionId() },
  { key: "uuid", label: "UUID v4", desc: "RFC 4122", fn: () => generateUUIDv4() },
  { key: "guid", label: "GUID", desc: "Formato Windows", fn: () => generateGUID() },
  { key: "license", label: "License Key", desc: "Formato XXXXX-XXXXX", fn: () => generateLicenseKey() },
  { key: "activation", label: "Activation Key", desc: "Formato curto", fn: () => generateActivationKey() },
  { key: "hex", label: "Random Hex", desc: "256 bits", fn: () => generateRandomHex(32) },
  { key: "base64", label: "Random Base64", desc: "256 bits", fn: () => generateApiToken(32) }
];

export function ApiKeyGenerator() {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(GENERATORS.map((g) => [g.key, g.fn()]))
  );
  const incrementCodes = useAppStore((s) => s.incrementCodes);

  const regen = (key: string, fn: () => string) => {
    setValues((v) => ({ ...v, [key]: fn() }));
    incrementCodes();
  };
  const copy = (v: string) => copyToClipboard(v);

  return (
    <div className="grid grid-cols-2 gap-4">
      {GENERATORS.map((g) => (
        <Card key={g.key} className="p-5">
          <CardHeader title={g.label} subtitle={g.desc} />
          <div className="px-5 pb-5">
            <div className="h-11 rounded-lg bg-black/40 border border-white/10 flex items-center px-3 mb-3 overflow-hidden">
              <span className="font-mono text-[12.5px] text-vault-bright truncate">{values[g.key]}</span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="primary" onClick={() => copy(values[g.key])} className="flex-1"><Copy size={13} /> Copiar</Button>
              <Button size="sm" variant="secondary" onClick={() => regen(g.key, g.fn)}><RefreshCw size={13} /></Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
