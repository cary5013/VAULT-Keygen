import { copyToClipboard } from "@/lib/clipboard";
import { useRef, useState } from "react";
import { Upload, Copy, CheckCircle2, XCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Controls";

async function hashFile(file: File, algo: "SHA-1" | "SHA-256" | "SHA-512"): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest(algo, buffer);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function FileHashChecker() {
  const [fileName, setFileName] = useState("");
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [compareValue, setCompareValue] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = async (file: File) => {
    setLoading(true);
    setFileName(file.name);
    const [sha1, sha256, sha512] = await Promise.all([
      hashFile(file, "SHA-1"), hashFile(file, "SHA-256"), hashFile(file, "SHA-512")
    ]);
    setHashes({ "SHA-1": sha1, "SHA-256": sha256, "SHA-512": sha512 });
    setLoading(false);
  };

  const copy = (v: string) => copyToClipboard(v);
  const match = compareValue ? Object.values(hashes).some((h) => h.toLowerCase() === compareValue.trim().toLowerCase()) : null;

  return (
    <div className="max-w-2xl space-y-6">
      <Card
        className="p-8 border-dashed cursor-pointer hover:bg-white/[0.03] transition-colors text-center"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]); }}
      >
        <input ref={inputRef} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
        <Upload size={22} className="mx-auto text-vault-muted mb-2" />
        <p className="text-[13.5px] text-vault-text">{fileName || "Arraste um ficheiro ou clique para selecionar"}</p>
        <p className="text-[11.5px] text-vault-muted mt-1">Processado localmente. O ficheiro nunca sai do seu computador.</p>
      </Card>

      {loading && <p className="text-[13px] text-vault-muted">A calcular hashes…</p>}

      {Object.keys(hashes).length > 0 && (
        <div className="space-y-3">
          {Object.entries(hashes).map(([algo, value]) => (
            <Card key={algo} className="p-4 flex items-center gap-3">
              <span className="w-20 shrink-0 text-[13px] font-medium text-vault-bright">{algo}</span>
              <div className="flex-1 h-9 rounded-lg bg-black/40 border border-white/10 flex items-center px-3 overflow-hidden">
                <span className="font-mono text-[11.5px] text-vault-subtle truncate">{value}</span>
              </div>
              <Button size="sm" onClick={() => copy(value)}><Copy size={13} /></Button>
            </Card>
          ))}

          <Card className="p-4">
            <p className="text-[12.5px] text-vault-muted mb-2">Comparar com um hash conhecido</p>
            <div className="flex items-center gap-2">
              <Input value={compareValue} onChange={(e) => setCompareValue(e.target.value)} placeholder="Colar hash para comparar…" className="font-mono text-[12.5px]" />
              {compareValue && (match ? <CheckCircle2 size={18} className="text-vault-bright shrink-0" /> : <XCircle size={18} className="text-vault-muted shrink-0" />)}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
