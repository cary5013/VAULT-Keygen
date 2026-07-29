import { copyToClipboard } from "@/lib/clipboard";
import { useEffect, useState } from "react";
import { Copy, RefreshCw, Dice5 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Toggle, Slider, Input } from "@/components/ui/Controls";
import {
  DEFAULT_PASSPHRASE_OPTIONS, generatePassphrase, generateDicewareRoll, type PassphraseOptions
} from "@/lib/crypto/passphrase";
import { analyzeStrength } from "@/lib/crypto/strength";
import { useHistoryStore } from "@/store/useHistoryStore";
import { useAppStore } from "@/store/useAppStore";

export function PassphraseGenerator() {
  const [opts, setOpts] = useState<PassphraseOptions>(DEFAULT_PASSPHRASE_OPTIONS);
  const [phrase, setPhrase] = useState("");
  const [roll, setRoll] = useState("");
  const addHistory = useHistoryStore((s) => s.add);
  const incrementPasswords = useAppStore((s) => s.incrementPasswords);

  const regenerate = () => {
    const p = generatePassphrase(opts);
    setPhrase(p);
    addHistory(p, "passphrase");
    incrementPasswords();
  };

  useEffect(() => { regenerate(); }, [opts.wordCount, opts.language, opts.separator, opts.capitalize, opts.includeNumber, opts.includeSymbol]); // eslint-disable-line

  const copy = (v: string) => copyToClipboard(v);
  const strength = analyzeStrength(phrase);

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        <Card className="p-6">
          <div className="h-16 rounded-xl bg-black/40 border border-white/10 flex items-center px-4 mb-4">
            <span className="flex-1 font-mono text-[16px] text-vault-bright truncate">{phrase}</span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <Button variant="primary" onClick={() => copy(phrase)} className="flex-1"><Copy size={15} /> Copiar</Button>
            <Button variant="secondary" onClick={regenerate}><RefreshCw size={15} /> Regenerar</Button>
          </div>
          <p className="text-[12px] text-vault-muted">Entropia estimada: <span className="text-vault-bright font-mono">{strength.entropyBits} bits</span> · Tempo de quebra offline: <span className="text-vault-bright">{strength.crackTimeOffline}</span></p>
        </Card>

        <Card className="p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13.5px] text-vault-text">Número de palavras</span>
              <span className="text-[13.5px] text-vault-bright font-mono">{opts.wordCount}</span>
            </div>
            <Slider value={opts.wordCount} min={3} max={12} onChange={(v) => setOpts((o) => ({ ...o, wordCount: v }))} />
          </div>

          <div>
            <p className="text-[13.5px] text-vault-text mb-2">Idioma</p>
            <div className="flex gap-2">
              {(["pt", "en"] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setOpts((o) => ({ ...o, language: lang }))}
                  className={`h-8 px-4 rounded-lg text-[13px] border transition-colors ${opts.language === lang ? "accent-selected" : "border-white/10 text-vault-subtle hover:text-vault-bright"}`}
                >
                  {lang === "pt" ? "Português" : "English"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[13.5px] text-vault-text mb-2">Separador</p>
            <Input value={opts.separator} onChange={(e) => setOpts((o) => ({ ...o, separator: e.target.value }))} className="w-24" maxLength={3} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Toggle label="Capitalizar" checked={opts.capitalize} onChange={(v) => setOpts((o) => ({ ...o, capitalize: v }))} />
            <Toggle label="Incluir número" checked={opts.includeNumber} onChange={(v) => setOpts((o) => ({ ...o, includeNumber: v }))} />
            <Toggle label="Incluir símbolo" checked={opts.includeSymbol} onChange={(v) => setOpts((o) => ({ ...o, includeSymbol: v }))} />
          </div>
        </Card>
      </div>

      <Card className="p-6 h-fit">
        <div className="flex items-center gap-2 mb-3">
          <Dice5 size={16} className="text-vault-bright" />
          <p className="text-[13.5px] font-medium text-vault-text">Diceware clássico</p>
        </div>
        <p className="text-[12px] text-vault-muted mb-4">Gera a sequência numérica tradicional (5 dígitos) para consultar listas diceware físicas.</p>
        <div className="font-mono text-2xl text-vault-bright text-center py-4 bg-black/30 rounded-xl border border-white/10 mb-3">
          {roll || "— — — — —"}
        </div>
        <Button className="w-full" onClick={() => setRoll(generateDicewareRoll())}>Lançar dados</Button>
      </Card>
    </div>
  );
}
