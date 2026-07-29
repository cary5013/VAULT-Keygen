import { useRef, useState } from "react";
import { Download, Upload, CheckCircle2, XCircle, ShieldCheck } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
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

  const exportPolicy = () => {
    const blob = new Blob([JSON.stringify(policy, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${policy.name.toLowerCase().replace(/\s+/g, "-")}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const importPolicy = async (file: File) => {
    const text = await file.text();
    try {
      const parsed = JSON.parse(text) as PasswordPolicy;
      setPolicy(parsed);
    } catch {
      /* formato invalido - ignorado silenciosamente */
    }
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        <Card>
          <CardHeader
            title="Modelo de política"
            subtitle="Comece a partir de um modelo ou personalize do zero"
            action={
              <div className="flex gap-2">
                <Button size="sm" onClick={exportPolicy}><Download size={13} /> Exportar</Button>
                <Button size="sm" variant="secondary" onClick={() => importRef.current?.click()}><Upload size={13} /> Importar</Button>
                <input ref={importRef} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && importPolicy(e.target.files[0])} />
              </div>
            }
          />
          <div className="px-5 pb-5 flex flex-wrap gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.name}
                onClick={() => setPolicy(t)}
                className={`btn btn-sm ${policy.name === t.name ? "accent-selected" : ""}`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-6">
          <Input value={policy.name} onChange={(e) => setPolicy((p) => ({ ...p, name: e.target.value }))} placeholder="Nome da política" />

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13.5px] text-vault-text">Comprimento mínimo</span>
              <span className="text-[13.5px] text-vault-bright font-mono">{policy.minLength}</span>
            </div>
            <Slider value={policy.minLength} min={4} max={64} onChange={(v) => setPolicy((p) => ({ ...p, minLength: v }))} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13.5px] text-vault-text">Comprimento máximo</span>
              <span className="text-[13.5px] text-vault-bright font-mono">{policy.maxLength}</span>
            </div>
            <Slider value={policy.maxLength} min={8} max={256} onChange={(v) => setPolicy((p) => ({ ...p, maxLength: v }))} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13.5px] text-vault-text">Entropia mínima exigida</span>
              <span className="text-[13.5px] text-vault-bright font-mono">{policy.minEntropyBits} bits</span>
            </div>
            <Slider value={policy.minEntropyBits} min={20} max={128} onChange={(v) => setPolicy((p) => ({ ...p, minEntropyBits: v }))} />
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <Toggle label="Exigir maiúsculas" checked={policy.requireUpper} onChange={(v) => setPolicy((p) => ({ ...p, requireUpper: v }))} />
            <Toggle label="Exigir minúsculas" checked={policy.requireLower} onChange={(v) => setPolicy((p) => ({ ...p, requireLower: v }))} />
            <Toggle label="Exigir números" checked={policy.requireDigit} onChange={(v) => setPolicy((p) => ({ ...p, requireDigit: v }))} />
            <Toggle label="Exigir símbolos" checked={policy.requireSymbol} onChange={(v) => setPolicy((p) => ({ ...p, requireSymbol: v }))} />
            <Toggle label="Proibir repetições" checked={policy.forbidRepeats} onChange={(v) => setPolicy((p) => ({ ...p, forbidRepeats: v }))} />
            <Toggle label="Proibir padrões comuns" checked={policy.forbidCommonPatterns} onChange={(v) => setPolicy((p) => ({ ...p, forbidCommonPatterns: v }))} />
          </div>
        </Card>
      </div>

      <Card className="p-6 h-fit">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck size={16} className="accent-text" />
          <p className="text-[13.5px] font-medium text-vault-text">Testar política</p>
        </div>
        <Input
          value={testPassword}
          onChange={(e) => setTestPassword(e.target.value)}
          placeholder="Escreva uma password para testar…"
          className="mb-4 font-mono"
        />
        <div className="space-y-2">
          {results.map((r) => (
            <div key={r.rule} className="flex items-center gap-2">
              {r.passed ? <CheckCircle2 size={14} className="accent-text shrink-0" /> : <XCircle size={14} className="text-vault-muted shrink-0" />}
              <span className={`text-[12.5px] ${r.passed ? "text-vault-text" : "text-vault-muted"}`}>{r.rule}</span>
            </div>
          ))}
        </div>
        {testPassword && (
          <div
            className="mt-4 p-3 rounded-xl text-center text-[13px] font-medium"
            style={allPassed ? { background: "var(--accent)", color: "var(--accent-ink)" } : { background: "rgba(255,255,255,0.05)", color: "var(--text-secondary)" }}
          >
            {allPassed ? "Conforme com a política" : "Não conforme"}
          </div>
        )}
      </Card>
    </div>
  );
}
