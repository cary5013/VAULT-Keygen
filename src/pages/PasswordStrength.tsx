import { useMemo, useState } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { analyzeStrength, evolutionSteps } from "@/lib/crypto/strength";
import { clsx } from "@/lib/clsx";

const SCORE_COLORS = ["bg-white/20", "bg-white/35", "bg-white/55", "bg-white/75", "bg-white"];

export function PasswordStrength() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(true);
  const strength = useMemo(() => analyzeStrength(password), [password]);
  const evolution = useMemo(() => evolutionSteps(password || "senha"), [password]);

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        <Card className="p-6">
          <p className="text-[13px] text-vault-muted mb-2">Password a analisar</p>
          <div className="relative">
            <input
              type={visible ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Escreva ou cole uma password…"
              className="w-full h-12 rounded-xl bg-black/40 border border-white/10 px-4 pr-11 text-[15px] font-mono text-vault-text focus-ring"
            />
            <button onClick={() => setVisible((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-vault-muted hover:text-vault-bright">
              {visible ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="mt-5">
            <div className="flex gap-1.5 mb-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className={clsx("h-1.5 flex-1 rounded-full transition-colors", i <= strength.score ? SCORE_COLORS[strength.score] : "bg-white/[0.06]")} />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-vault-bright" />
              <span className="text-[14px] font-medium text-vault-bright">{strength.label}</span>
              <span className="text-[13px] text-vault-muted">· {strength.entropyBits} bits de entropia</span>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Card className="p-5">
            <p className="text-[12px] text-vault-muted mb-1">Tempo estimado de quebra (offline)</p>
            <p className="text-[20px] font-semibold text-vault-bright">{strength.crackTimeOffline}</p>
          </Card>
          <Card className="p-5">
            <p className="text-[12px] text-vault-muted mb-1">Tempo estimado de quebra (online)</p>
            <p className="text-[20px] font-semibold text-vault-bright">{strength.crackTimeOnline}</p>
          </Card>
        </div>

        <Card className="p-6">
          <p className="text-[13.5px] font-medium text-vault-text mb-3">Sugestões</p>
          <ul className="space-y-2">
            {strength.suggestions.map((s, i) => (
              <li key={i} className="text-[13px] text-vault-subtle flex gap-2">
                <span className="text-vault-muted">—</span> {s}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-6 h-fit">
        <p className="text-[13.5px] font-medium text-vault-text mb-1">Password Evolution</p>
        <p className="text-[12px] text-vault-muted mb-4">Como pequenas alterações aumentam a entropia.</p>
        <div className="space-y-3">
          {evolution.map((step, i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[12.5px] text-vault-subtle">{step.label}</span>
                <span className="text-[12px] font-mono text-vault-bright">{step.entropy} bits</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  className="h-full bg-vault-bright transition-all duration-500"
                  style={{ width: `${Math.min(100, (step.entropy / 100) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
