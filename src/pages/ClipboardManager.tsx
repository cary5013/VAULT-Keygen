import { copyToClipboard } from "@/lib/clipboard";
import { useEffect, useState } from "react";
import { Copy, Trash2, Lock, Timer } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Controls";
import { useVaultStore } from "@/store/useVaultStore";

export function ClipboardManager() {
  const { clipboardHistory, pushClipboard, clearClipboard } = useVaultStore();
  const [entry, setEntry] = useState("");
  const [ttl, setTtl] = useState(30);
  const [, forceTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => forceTick((n) => n + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const add = () => {
    if (!entry) return;
    pushClipboard(entry, ttl > 0 ? ttl : null);
    setEntry("");
  };

  const copy = (v: string) => copyToClipboard(v);

  const timeLeft = (expiresAt: number | null) => {
    if (!expiresAt) return null;
    const remaining = Math.max(0, Math.round((expiresAt - Date.now()) / 1000));
    return remaining;
  };

  const active = clipboardHistory.filter((e) => !e.expiresAt || timeLeft(e.expiresAt)! > 0);

  return (
    <div className="space-y-6">
      <Card className="p-5 flex items-center gap-3">
        <Input value={entry} onChange={(e) => setEntry(e.target.value)} placeholder="Adicionar entrada ao clipboard manager…" className="flex-1" />
        <div className="flex items-center gap-1.5 shrink-0">
          <Timer size={14} className="text-vault-muted" />
          <Input type="number" value={ttl} onChange={(e) => setTtl(Number(e.target.value))} className="w-16 text-center" min={0} />
          <span className="text-[12px] text-vault-muted">seg</span>
        </div>
        <Button onClick={add}>Guardar</Button>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-[13.5px] font-medium text-vault-text">Histórico ({active.length})</p>
        <Button size="sm" variant="danger-ghost" onClick={clearClipboard}><Trash2 size={13} /> Limpar tudo</Button>
      </div>

      <div className="space-y-2">
        {active.length === 0 && (
          <Card className="p-8 text-center">
            <Lock size={20} className="mx-auto text-vault-muted mb-2" />
            <p className="text-[13px] text-vault-muted">Sem entradas guardadas.</p>
          </Card>
        )}
        {active.map((e) => {
          const remaining = timeLeft(e.expiresAt);
          return (
            <Card key={e.id} className="p-4 flex items-center gap-3">
              <span className="flex-1 font-mono text-[13px] text-vault-bright truncate">{e.value}</span>
              {remaining !== null && <span className="text-[11.5px] text-vault-muted shrink-0">expira em {remaining}s</span>}
              <Button size="sm" onClick={() => copy(e.value)}><Copy size={13} /></Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
