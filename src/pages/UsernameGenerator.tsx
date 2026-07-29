import { copyToClipboard } from "@/lib/clipboard";
import { useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { generateUsernameBatch, type Platform } from "@/lib/crypto/username";
import { useAppStore } from "@/store/useAppStore";

const PLATFORMS: { id: Platform; label: string }[] = [
  { id: "discord", label: "Discord" },
  { id: "steam", label: "Steam" },
  { id: "github", label: "GitHub" },
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "kick", label: "Kick" },
  { id: "youtube", label: "YouTube" },
  { id: "twitch", label: "Twitch" },
  { id: "x", label: "X" }
];

export function UsernameGenerator() {
  const [platform, setPlatform] = useState<Platform>("discord");
  const [names, setNames] = useState<string[]>(() => generateUsernameBatch("discord"));
  const incrementCodes = useAppStore((s) => s.incrementCodes);

  const regenerate = (p: Platform) => {
    setPlatform(p);
    setNames(generateUsernameBatch(p));
    incrementCodes(8);
  };

  const copy = (v: string) => copyToClipboard(v);

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              onClick={() => regenerate(p.id)}
              className={`h-9 px-4 rounded-lg text-[13px] border transition-colors ${platform === p.id ? "accent-selected" : "border-white/10 text-vault-subtle hover:text-vault-bright"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[13.5px] font-medium text-vault-text">Sugestões para {PLATFORMS.find((p) => p.id === platform)?.label}</p>
          <Button size="sm" onClick={() => regenerate(platform)}><RefreshCw size={14} /> Gerar novos</Button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {names.map((n, i) => (
            <button
              key={i}
              onClick={() => copy(n)}
              className="flex items-center justify-between px-4 h-11 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.07] transition-colors group"
            >
              <span className="font-mono text-[14px] text-vault-bright">{n}</span>
              <Copy size={14} className="text-vault-muted group-hover:text-vault-bright" />
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
