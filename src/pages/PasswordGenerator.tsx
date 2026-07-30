import { useEffect, useState } from "react";
import { Copy, RefreshCw, Star, Download, Search, Shield, Zap } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Toggle, Slider, Input, Badge } from "@/components/ui/Controls";
import {
  DEFAULT_PASSWORD_OPTIONS, generatePassword, generateMultiple, type PasswordOptions
} from "@/lib/crypto/password";
import { analyzeStrength } from "@/lib/crypto/strength";
import { useHistoryStore } from "@/store/useHistoryStore";
import { useAppStore } from "@/store/useAppStore";
import { useToastStore } from "@/store/useToastStore";

const PRESETS: { label: string; opts: Partial<PasswordOptions>; icon?: string }[] = [
  { label: "Wi-Fi", opts: { length: 24, lower: true, upper: true, digits: true, symbols: false, avoidSimilar: true } },
  { label: "Banca", opts: { length: 16, lower: true, upper: true, digits: true, symbols: true, avoidSimilar: true, avoidAmbiguous: true } },
  { label: "Jogos", opts: { length: 14, lower: true, upper: true, digits: true, symbols: false, avoidSimilar: true } },
  { label: "PIN", opts: { length: 6, lower: false, upper: false, digits: true, symbols: false } },
  { label: "Máxima", opts: { length: 40, lower: true, upper: true, digits: true, symbols: true, avoidSimilar: false, avoidAmbiguous: false } }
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

  useEffect(() => { regenerate(); }, []); // eslint-disable-line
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

  const strengthColor =
    strength.score >= 4 ? "var(--success)" :
    strength.score >= 3 ? "var(--accent-2)" :
    strength.score >= 2 ? "var(--warning)" : "var(--danger)";

  return (
    <div className="grid grid-cols-12 gap-5 h-full">

      {/* LEFT — Main Generator */}
      <div className="col-span-8 flex flex-col gap-5">

        {/* Hero Password Card */}
        <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent pointer-events-none" />
          
          <div className="relative p-7">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full" style={{ background: strengthColor }} />
                <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)] font-semibold">
                  Password gerada
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[var(--text-muted)]">{strength.label}</span>
                <div className="h-1.5 w-16 rounded-full bg-[var(--surface-3)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(strength.score / 4) * 100}%`,
                      background: strengthColor
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="mb-6">
              <p className="font-mono text-[22px] leading-tight tracking-tight text-[var(--text)] break-all select-all">
                {password || "—"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => copy(password)}
                className="flex-1 h-11 rounded-xl flex items-center justify-center gap-2.5
                           bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-[13.5px]
                           hover:bg-[var(--accent-hover)] active:scale-[0.98]
                           transition-all duration-150"
              >
                <Copy size={15} strokeWidth={2} />
                {copied ? "Copiado" : "Copiar password"}
              </button>
              <button
                onClick={regenerate}
                className="h-11 w-11 rounded-xl flex items-center justify-center
                           border border-[var(--border)] bg-[var(--surface-2)]
                           text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-hover)]
                           active:scale-[0.96] transition-all duration-150"
              >
                <RefreshCw size={16} strokeWidth={1.8} />
              </button>
            </div>
          </div>
        </div>

        {/* Controls Row */}
        <div className="grid grid-cols-2 gap-5">

          {/* Length + Presets */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[12px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold">
                Comprimento
              </span>
              <span className="text-[20px] font-mono tabular-nums text-[var(--text)] leading-none">
                {opts.length}
              </span>
            </div>
            <Slider
              value={opts.length}
              min={6}
              max={128}
              onChange={(v) => setOpts((o) => ({ ...o, length: v }))}
            />

            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-3">
                Presets
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => setOpts((o) => ({ ...o, ...p.opts }))}
                    className="h-7 px-2.5 rounded-lg text-[12px] font-medium
                               border border-[var(--border)] bg-transparent
                               text-[var(--text-secondary)]
                               hover:bg-[var(--surface-2)] hover:text-[var(--text)] hover:border-[var(--border-hover)]
                               transition-all duration-150"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Character Sets */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-4">
              Conjuntos de caracteres
            </p>
            <div className="grid grid-cols-1 gap-3">
              <Toggle label="Minúsculas (a–z)" checked={opts.lower} onChange={(v) => setOpts((o) => ({ ...o, lower: v }))} />
              <Toggle label="Maiúsculas (A–Z)" checked={opts.upper} onChange={(v) => setOpts((o) => ({ ...o, upper: v }))} />
              <Toggle label="Números (0–9)" checked={opts.digits} onChange={(v) => setOpts((o) => ({ ...o, digits: v }))} />
              <Toggle label="Símbolos (!@#$%)" checked={opts.symbols} onChange={(v) => setOpts((o) => ({ ...o, symbols: v }))} />
            </div>
          </div>
        </div>

        {/* Advanced + Batch */}
        <div className="grid grid-cols-2 gap-5">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-4">
              Opções avançadas
            </p>
            <div className="space-y-3">
              <Toggle label="Emoji" checked={opts.emoji} onChange={(v) => setOpts((o) => ({ ...o, emoji: v }))} />
              <Toggle label="Unicode" checked={opts.unicode} onChange={(v) => setOpts((o) => ({ ...o, unicode: v }))} />
              <Toggle label="Evitar semelhantes" checked={opts.avoidSimilar} onChange={(v) => setOpts((o) => ({ ...o, avoidSimilar: v }))} />
              <Toggle label="Evitar ambíguos" checked={opts.avoidAmbiguous} onChange={(v) => setOpts((o) => ({ ...o, avoidAmbiguous: v }))} />
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold">
                Gerar em lote
              </p>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={1}
                  max={500}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-16 h-7 text-center text-[13px]"
                />
                <button
                  onClick={() => setBatch(generateMultiple(opts, count))}
                  className="h-7 px-3 rounded-lg text-[12px] font-medium
                             bg-[var(--surface-2)] border border-[var(--border)]
                             text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-hover)]
                             transition-all duration-150"
                >
                  Gerar
                </button>
              </div>
            </div>

            {batch.length > 0 ? (
              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[160px]">
                {batch.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => copy(p)}
                    className="w-full text-left font-mono text-[12px] px-3 h-8 rounded-lg
                               bg-[var(--surface-2)] border border-transparent
                               text-[var(--text-secondary)] truncate
                               hover:border-[var(--border)] hover:text-[var(--text)]
                               transition-all duration-150"
                  >
                    {p}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-[12.5px] text-[var(--text-faint)]">
                Nenhuma password gerada
              </div>
            )}

            {batch.length > 0 && (
              <button
                onClick={exportList}
                className="mt-3 h-8 w-full rounded-lg flex items-center justify-center gap-2
                           text-[12px] text-[var(--text-muted)] hover:text-[var(--text)]
                           border border-dashed border-[var(--border)] hover:border-[var(--border-hover)]
                           transition-all duration-150"
              >
                <Download size={13} strokeWidth={1.8} />
                Exportar lista
              </button>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT — History */}
      <div className="col-span-4">
        <div className="h-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] flex flex-col overflow-hidden">
          <div className="px-5 pt-5 pb-4 border-b border-[var(--border)]">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-[14px] font-medium text-[var(--text)]">Histórico</h3>
              <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                {entries.length}
              </span>
            </div>
            <p className="text-[12px] text-[var(--text-faint)] mb-4">
              Passwords geradas recentemente
            </p>

            <div className="relative">
              <Search
                size={13}
                strokeWidth={1.8}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrar…"
                className="pl-8 h-8 text-[12.5px] bg-[var(--surface-2)]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
            {filtered.slice(0, 50).map((e) => (
              <div
                key={e.id}
                className="group flex items-center gap-2 px-2.5 h-9 rounded-lg
                           hover:bg-[var(--surface-2)] transition-colors duration-150"
              >
                <button
                  onClick={() => copy(e.value)}
                  className="flex-1 text-left font-mono text-[12px] text-[var(--text-secondary)]
                             truncate group-hover:text-[var(--text)] transition-colors"
                >
                  {e.value}
                </button>
                <button
                  onClick={() => toggleFav(e.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Star
                    size={13}
                    strokeWidth={1.8}
                    className={e.favorite
                      ? "fill-[var(--text)] text-[var(--text)]"
                      : "text-[var(--text-muted)]"
                    }
                  />
                </button>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="h-32 flex items-center justify-center text-[12.5px] text-[var(--text-faint)]">
                Sem resultados
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}