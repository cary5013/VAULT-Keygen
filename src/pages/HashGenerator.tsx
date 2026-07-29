import { copyToClipboard } from "@/lib/clipboard";
import { useEffect, useState } from "react";
import { Copy, KeyRound } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Controls";
import { computeHash, computeHmac, type HashAlgorithm, type HmacAlgorithm } from "@/lib/crypto/hash";

const ALGOS: HashAlgorithm[] = ["MD5", "SHA1", "SHA256", "SHA512", "Bcrypt", "Argon2"];
const HMAC_ALGOS: HmacAlgorithm[] = ["SHA-256", "SHA-512"];

export function HashGenerator() {
  const [input, setInput] = useState("VAULT KeyGen");
  const [results, setResults] = useState<Partial<Record<HashAlgorithm, string>>>({});
  const [loading, setLoading] = useState<HashAlgorithm | null>(null);

  const [hmacMessage, setHmacMessage] = useState("VAULT KeyGen");
  const [hmacSecret, setHmacSecret] = useState("chave-secreta");
  const [hmacAlgo, setHmacAlgo] = useState<HmacAlgorithm>("SHA-256");
  const [hmacResult, setHmacResult] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const fast: HashAlgorithm[] = ["MD5", "SHA1", "SHA256", "SHA512"];
      const out: Partial<Record<HashAlgorithm, string>> = {};
      for (const algo of fast) {
        out[algo] = await computeHash(algo, input);
      }
      if (!cancelled) setResults((r) => ({ ...r, ...out }));
    })();
    return () => { cancelled = true; };
  }, [input]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!hmacMessage || !hmacSecret) { setHmacResult(""); return; }
      const value = await computeHmac(hmacAlgo, hmacMessage, hmacSecret);
      if (!cancelled) setHmacResult(value);
    })();
    return () => { cancelled = true; };
  }, [hmacMessage, hmacSecret, hmacAlgo]);

  const computeSlow = async (algo: HashAlgorithm) => {
    setLoading(algo);
    try {
      const value = await computeHash(algo, input);
      setResults((r) => ({ ...r, [algo]: value }));
    } catch {
      setResults((r) => ({ ...r, [algo]: "Indisponível (dependência WASM em falta)" }));
    } finally {
      setLoading(null);
    }
  };

  const copy = (v?: string) => v && copyToClipboard(v);

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <p className="text-[13px] text-vault-muted mb-2">Texto de entrada</p>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={3}
          className="input w-full font-mono text-[13px]"
        />
      </Card>

      <div className="space-y-3">
        {ALGOS.map((algo) => (
          <Card key={algo} className="p-4 flex items-center gap-4">
            <span className="w-20 shrink-0 text-[13px] font-medium text-vault-bright">{algo}</span>
            <div className="flex-1 h-10 rounded-lg bg-black/40 border border-white/10 flex items-center px-3 overflow-hidden">
              <span className="font-mono text-[12px] text-vault-subtle truncate">
                {results[algo] ?? (algo === "Bcrypt" || algo === "Argon2" ? "Clique em calcular…" : "")}
              </span>
            </div>
            {(algo === "Bcrypt" || algo === "Argon2") ? (
              <Button size="sm" onClick={() => computeSlow(algo)} disabled={loading === algo}>
                {loading === algo ? "A calcular…" : "Calcular"}
              </Button>
            ) : null}
            <Button size="sm" variant="secondary" onClick={() => copy(results[algo])}><Copy size={13} /></Button>
          </Card>
        ))}
      </div>
      <p className="text-[11.5px] text-vault-muted">
        Bcrypt e Argon2 usam salt aleatório em cada cálculo, por isso o resultado muda a cada clique — isso é esperado e correto.
      </p>

      <Card>
        <CardHeader
          title="HMAC"
          subtitle="Assinatura com chave secreta — usada para verificar integridade e autenticidade de mensagens"
          icon={<KeyRound size={16} />}
        />
        <div className="px-5 pb-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[12px] text-vault-muted mb-1.5">Mensagem</p>
              <Input value={hmacMessage} onChange={(e) => setHmacMessage(e.target.value)} className="font-mono" />
            </div>
            <div>
              <p className="text-[12px] text-vault-muted mb-1.5">Chave secreta</p>
              <Input value={hmacSecret} onChange={(e) => setHmacSecret(e.target.value)} className="font-mono" />
            </div>
          </div>
          <div className="flex gap-2">
            {HMAC_ALGOS.map((a) => (
              <button key={a} onClick={() => setHmacAlgo(a)} className={`btn btn-sm ${hmacAlgo === a ? "accent-selected" : ""}`}>
                HMAC-{a.replace("-", "")}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-10 rounded-lg bg-black/40 border border-white/10 flex items-center px-3 overflow-hidden">
              <span className="font-mono text-[12px] text-vault-subtle truncate">{hmacResult || "—"}</span>
            </div>
            <Button size="sm" variant="secondary" onClick={() => copy(hmacResult)}><Copy size={13} /></Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
