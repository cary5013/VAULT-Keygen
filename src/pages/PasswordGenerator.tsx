import { useEffect, useState } from "react";
import { Copy, RefreshCw, Star, Download, Upload, Search } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Toggle, Slider, Input, Badge } from "@/components/ui/Controls";
import {
  DEFAULT_PASSWORD_OPTIONS, generatePassword, generateMultiple, type PasswordOptions
} from "@/lib/crypto/password";
import { analyzeStrength } from "@/lib/crypto/strength";
import { useHistoryStore } from "@/store/useHistoryStore";
import { useAppStore } from "@/store/useAppStore";
import { useToastStore } from "@/store/useToastStore";

const PRESETS: { label: string; opts: Partial<PasswordOptions> }[] = [
  { label: "Wi-Fi Router", opts: { length: 24, lower: true, upper: true, digits: true, symbols: false, avoidSimilar: true } },
  { label: "Banca", opts: { length: 16, lower: true, upper: true, digits: true, symbols: true, avoidSimilar: true, avoidAmbiguous: true } },
  { label: "Jogos", opts: { length: 14, lower: true, upper: true, digits: true, symbols: false, avoidSimilar: true } },
  { label: "PIN numérico", opts: { length: 6, lower: false, upper: false, digits: true, symbols: false } },
  { label: "Máxima segurança", opts: { length: 40, lower: true, upper: true, digits: true, symbols: true, avoidSimilar: false, avoidAmbiguous: false } }
];

export function PasswordGenerator() {
  const [opts, setOpts] = useState<PasswordOptions>(DEFAULT_PASSWORD_OPTIONS);
  const [password, setPassword] = useState("");
  const [batch, setBatch] = useState<string[]>([]);
  const [count, setCount] = useState(5);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const addHistory = useHistoryStore((s) => s.add);
  const entries = useHistoryStore((s) => s.entries).filter((e) => e.kind === "password");
  const toggleFav = useHistoryStore((s) => s.toggleFavorite);
  const incrementPasswords = useAppStore((s) => s.incrementPasswords);

  const regenerate = () => {
    try {
      const p = generatePassword(opts);
      setPassword(p);
      addHistory(p, "password");
      incrementPasswords();
    } catch {
      setPassword("");
    }
  };

  useEffect(() => { regenerate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { regenerate(); }, [opts.length, opts.lower, opts.upper, opts.digits, opts.symbols, opts.emoji, opts.unicode, opts.avoidSimilar, opts.avoidAmbiguous]); // eslint-disable-line

  const copy = async (value: string) => {
    await navigator.clipboard.writeText(value);
    useToastStore.getState().push("Copiado para a área de transferência", "success");
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const strength = analyzeStrength(password);
  const filtered = query ? entries.filter((e) => e.value.includes(query)) : entries;

  const exportList = () => {
    const blob = new Blob([batch.join("\n") || password], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "vault-passwords.txt"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex-1 h-14 rounded-xl bg-black/40 border border-white/10 flex items-center px-4">
              <span className="flex-1 font-mono text-[15px] tracking-tight text-vault-bright truncate">
                {password || "—"}
              </span>
              <Badge tone={strength.score >= 3 ? "bright" : "outline"}>{strength.label}</Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="primary" onClick={() => copy(password)} className="flex-1">
              <Copy size={15} /> {copied ? "Copiado!" : "Copiar"}
            </Button>
            <Button variant="secondary" onClick={regenerate}><RefreshCw size={15} /> Regenerar</Button>
          </div>
        </Card>

        <Card className="p-4">
          <p className="text-[12px] text-vault-muted mb-2.5 px-1">Presets rápidos</p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.label} onClick={() => setOpts((o) => ({ ...o, ...p.opts }))} className="btn btn-sm">
                {p.label}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13.5px] text-vault-text">Comprimento</span>
              <span className="text-[13.5px] text-vault-bright font-mono mono-num">{opts.length}</span>
            </div>
            <Slider value={opts.length} min={6} max={128} onChange={(v) => setOpts((o) => ({ ...o, length: v }))} />
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <Toggle label="Minúsculas (a-z)" checked={opts.lower} onChange={(v) => setOpts((o) => ({ ...o, lower: v }))} />
            <Toggle label="Maiúsculas (A-Z)" checked={opts.upper} onChange={(v) => setOpts((o) => ({ ...o, upper: v }))} />
            <Toggle label="Números (0-9)" checked={opts.digits} onChange={(v) => setOpts((o) => ({ ...o, digits: v }))} />
            <Toggle label="Símbolos (!@#$)" checked={opts.symbols} onChange={(v) => setOpts((o) => ({ ...o, symbols: v }))} />
            <Toggle label="Emoji" checked={opts.emoji} onChange={(v) => setOpts((o) => ({ ...o, emoji: v }))} />
            <Toggle label="Unicode" checked={opts.unicode} onChange={(v) => setOpts((o) => ({ ...o, unicode: v }))} />
            <Toggle label="Evitar semelhantes (l,1,I,O,0)" checked={opts.avoidSimilar} onChange={(v) => setOpts((o) => ({ ...o, avoidSimilar: v }))} />
            <Toggle label="Evitar ambíguos ({ } [ ] ( ))" checked={opts.avoidAmbiguous} onChange={(v) => setOpts((o) => ({ ...o, avoidAmbiguous: v }))} />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[13.5px] font-medium text-vault-text">Gerar em lote</p>
            <div className="flex items-center gap-2">
              <Input type="number" min={1} max={500} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-20 h-8 text-center" />
              <Button size="sm" onClick={() => setBatch(generateMultiple(opts, count))}>Gerar {count}</Button>
              {batch.length > 0 && <Button size="sm" variant="ghost" onClick={exportList}><Download size={14} /> Exportar</Button>}
            </div>
          </div>
          {batch.length > 0 && (
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {batch.map((p, i) => (
                <button key={i} onClick={() => copy(p)} className="text-left font-mono text-[12.5px] px-3 h-8 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 truncate transition-colors">
                  {p}
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="p-5">
          <CardHeader title="Histórico" subtitle={`${entries.length} passwords geradas`} icon={<Upload size={16} />} />
          <div className="px-5 pb-2">
            <div className="relative mb-3">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-vault-muted" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pesquisar histórico…" className="pl-8 h-8 text-[12.5px]" />
            </div>
            <div className="space-y-1 max-h-[420px] overflow-y-auto pb-3">
              {filtered.slice(0, 40).map((e) => (
                <div key={e.id} className="flex items-center gap-2 group">
                  <button onClick={() => copy(e.value)} className="flex-1 text-left font-mono text-[12px] px-2.5 h-8 rounded-lg hover:bg-white/[0.05] truncate text-vault-subtle hover:text-vault-bright transition-colors">
                    {e.value}
                  </button>
                  <button onClick={() => toggleFav(e.id)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Star size={13} className={e.favorite ? "fill-vault-bright text-vault-bright" : "text-vault-muted"} />
                  </button>
                </div>
              ))}
              {filtered.length === 0 && <p className="text-[12px] text-vault-muted px-2.5 py-4 text-center">Sem resultados.</p>}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
