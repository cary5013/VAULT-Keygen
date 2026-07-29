import { useState } from "react";
import { Eye, EyeOff, ShieldAlert, ShieldCheck, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { checkPasswordLeak, type LeakCheckResult } from "@/lib/crypto/leakcheck";

export function LeakChecker() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LeakCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const check = async () => {
    if (!password) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const r = await checkPasswordLeak(password);
      setResult(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro desconhecido.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <Card className="p-6">
        <p className="text-[13px] text-vault-muted mb-2">Password a verificar</p>
        <div className="relative mb-4">
          <input
            type={visible ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && check()}
            placeholder="Introduza a password…"
            className="w-full h-12 rounded-xl bg-black/40 border border-white/10 px-4 pr-11 text-[15px] font-mono text-vault-text focus-ring"
          />
          <button onClick={() => setVisible((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-vault-muted hover:text-vault-bright">
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <Button variant="primary" className="w-full" onClick={check} disabled={loading || !password}>
          {loading ? <Loader2 size={15} className="animate-spin" /> : "Verificar fuga de dados"}
        </Button>
        <p className="text-[11.5px] text-vault-muted mt-3 text-center">
          Apenas os 5 primeiros carateres do hash SHA-1 são enviados (k-anonimato). A password nunca sai do seu computador.
        </p>
      </Card>

      {error && (
        <Card className="p-5 border-white/20">
          <p className="text-[13px] text-vault-subtle">{error}</p>
        </Card>
      )}

      {result && (
        <Card className="p-6 flex items-center gap-4">
          {result.breached ? (
            <>
              <ShieldAlert size={28} className="text-vault-bright shrink-0" />
              <div>
                <p className="text-[15px] font-semibold text-vault-bright">Password comprometida</p>
                <p className="text-[13px] text-vault-muted">
                  Encontrada em {result.count.toLocaleString("pt-PT")} fugas de dados conhecidas. Recomendamos alterá-la imediatamente.
                </p>
              </div>
            </>
          ) : (
            <>
              <ShieldCheck size={28} className="text-vault-bright shrink-0" />
              <div>
                <p className="text-[15px] font-semibold text-vault-bright">Nenhuma fuga encontrada</p>
                <p className="text-[13px] text-vault-muted">Esta password não consta nas bases de dados públicas de fugas conhecidas.</p>
              </div>
            </>
          )}
        </Card>
      )}
    </div>
  );
}
