import { copyToClipboard } from "@/lib/clipboard";
import { useMemo, useState } from "react";
import { ArrowDownUp, Copy } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { encodeText, decodeText, type EncodingType } from "@/lib/crypto/encode";

const TYPES: { id: EncodingType; label: string }[] = [
  { id: "base64", label: "Base64" },
  { id: "url", label: "URL" },
  { id: "hex", label: "HEX" },
  { id: "ascii", label: "ASCII" },
  { id: "binary", label: "Binary" },
  { id: "unicode", label: "Unicode" }
];

export function Encoding() {
  const [type, setType] = useState<EncodingType>("base64");
  const [input, setInput] = useState("VAULT KeyGen é premium.");
  const [mode, setMode] = useState<"encode" | "decode">("encode");

  const output = useMemo(() => {
    try {
      return mode === "encode" ? encodeText(type, input) : decodeText(type, input);
    } catch {
      return "Entrada inválida para este formato.";
    }
  }, [type, input, mode]);

  const copy = (v: string) => copyToClipboard(v);

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => setType(t.id)}
              className={`h-9 px-4 rounded-lg text-[13px] border transition-colors ${type === t.id ? "accent-selected" : "border-white/10 text-vault-subtle hover:text-vault-bright"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 items-start">
        <Card className="p-5">
          <p className="text-[13px] text-vault-muted mb-2">{mode === "encode" ? "Texto original" : "Texto codificado"}</p>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            className="w-full rounded-xl bg-black/40 border border-white/10 p-3 text-[13px] font-mono text-vault-text focus-ring resize-none"
          />
        </Card>

        <Card className="p-5 relative">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[13px] text-vault-muted">{mode === "encode" ? "Resultado codificado" : "Resultado decodificado"}</p>
            <Button size="sm" variant="ghost" onClick={() => setMode((m) => (m === "encode" ? "decode" : "encode"))}>
              <ArrowDownUp size={13} /> Inverter
            </Button>
          </div>
          <div className="rounded-xl bg-black/40 border border-white/10 p-3 h-[180px] overflow-y-auto">
            <span className="text-[13px] font-mono text-vault-bright break-all whitespace-pre-wrap">{output}</span>
          </div>
          <Button size="sm" className="mt-3" onClick={() => copy(output)}><Copy size={13} /> Copiar resultado</Button>
        </Card>
      </div>
    </div>
  );
}
