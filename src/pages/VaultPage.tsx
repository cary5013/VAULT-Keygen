import { copyToClipboard } from "@/lib/clipboard";
import { useEffect, useState } from "react";
import { Lock, Plus, Trash2, Unlock, Copy, KeyRound, Hash as HashIcon, CreditCard, Fingerprint, Search, Tag } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Controls";
import { useVaultStore } from "@/store/useVaultStore";
import type { VaultItem } from "@/types";

const TYPES: { id: VaultItem["type"]; label: string; icon: React.ReactNode }[] = [
  { id: "password", label: "Password", icon: <KeyRound size={14} /> },
  { id: "pin", label: "PIN", icon: <HashIcon size={14} /> },
  { id: "license", label: "Licença", icon: <CreditCard size={14} /> },
  { id: "key", label: "Chave", icon: <Fingerprint size={14} /> }
];

export function VaultPage() {
  const { items, hasMasterPassword, isUnlocked, setupMasterPassword, unlock, addItem, decryptItem, removeItem } = useVaultStore();
  const [master, setMaster] = useState("");
  const [confirmMaster, setConfirmMaster] = useState("");
  const [unlockError, setUnlockError] = useState("");

  const [type, setType] = useState<VaultItem["type"]>("password");
  const [title, setTitle] = useState("");
  const [secret, setSecret] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [decrypted, setDecrypted] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const vaultItems = items.filter((i) => i.type !== "note");
  const allTags = Array.from(new Set(vaultItems.flatMap((i) => i.tags))).sort();

  useEffect(() => {
    if (!isUnlocked) return;
    (async () => {
      const map: Record<string, string> = {};
      for (const it of vaultItems) {
        try { map[it.id] = await decryptItem(it); } catch { /* ignore */ }
      }
      setDecrypted(map);
    })();
  }, [isUnlocked, items]); // eslint-disable-line

  if (!hasMasterPassword) {
    return (
      <div className="max-w-md mx-auto pt-8">
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-3">
            <Lock size={16} className="text-vault-bright" />
            <p className="text-[14px] font-medium text-vault-bright">Criar master password do Vault</p>
          </div>
          <p className="text-[12.5px] text-vault-muted mb-4">
            Uma única master password protege todo o cofre local (partilhada com Notas Seguras). Guarde-a num local seguro — não pode ser recuperada.
          </p>
          <div className="space-y-3">
            <Input type="password" placeholder="Master password" value={master} onChange={(e) => setMaster(e.target.value)} />
            <Input type="password" placeholder="Confirmar master password" value={confirmMaster} onChange={(e) => setConfirmMaster(e.target.value)} />
            <Button className="w-full" variant="primary" disabled={!master || master !== confirmMaster} onClick={() => setupMasterPassword(master)}>
              Criar cofre
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto pt-8">
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-3">
            <Lock size={16} className="text-vault-bright" />
            <p className="text-[14px] font-medium text-vault-bright">Vault bloqueado</p>
          </div>
          <Input type="password" placeholder="Master password" value={master} onChange={(e) => setMaster(e.target.value)} className="mb-3" />
          {unlockError && <p className="text-[12px] text-vault-subtle mb-3">{unlockError}</p>}
          <Button
            className="w-full"
            variant="primary"
            onClick={async () => {
              const ok = await unlock(master);
              setUnlockError(ok ? "" : "Password incorreta.");
            }}
          >
            <Unlock size={14} /> Desbloquear
          </Button>
        </Card>
      </div>
    );
  }

  const copy = (v: string) => copyToClipboard(v);

  const filtered = vaultItems.filter((it) => {
    const matchesQuery = !query ||
      it.title.toLowerCase().includes(query.toLowerCase()) ||
      it.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()));
    const matchesTag = !activeTag || it.tags.includes(activeTag);
    return matchesQuery && matchesTag;
  });

  return (
    <div className="grid grid-cols-3 gap-6">
      <Card className="p-5 h-fit">
        <p className="text-[13.5px] font-medium text-vault-text mb-3">Guardar no cofre</p>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => setType(t.id)}
              className={`flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12px] border transition-colors ${type === t.id ? "accent-selected" : "border-white/10 text-vault-subtle"}`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          <Input placeholder="Título / identificação" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input placeholder="Conteúdo secreto" value={secret} onChange={(e) => setSecret(e.target.value)} />
          <Input placeholder="Etiquetas, separadas por vírgula (ex: trabalho, email)" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />
          <Button
            className="w-full"
            variant="primary"
            disabled={!title || !secret}
            onClick={async () => {
              const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
              await addItem(title, type, secret, tags);
              setTitle(""); setSecret(""); setTagsInput("");
            }}
          >
            <Plus size={14} /> Guardar encriptado
          </Button>
        </div>
      </Card>

      <div className="col-span-2 space-y-3">
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-vault-muted" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pesquisar por título ou etiqueta…" className="pl-8" />
          </div>
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setActiveTag(null)} className={`btn btn-sm ${!activeTag ? "accent-selected" : ""}`}>Todas</button>
            {allTags.map((t) => (
              <button key={t} onClick={() => setActiveTag(t)} className={`btn btn-sm ${activeTag === t ? "accent-selected" : ""}`}>
                <Tag size={11} /> {t}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-[13px] text-vault-muted">{vaultItems.length === 0 ? "O cofre está vazio." : "Nenhum resultado para este filtro."}</p>
          </Card>
        )}
        {filtered.map((it) => (
          <Card key={it.id} className="p-4 flex items-center gap-3">
            <span className="text-vault-muted shrink-0">{TYPES.find((t) => t.id === it.type)?.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-[13px] font-medium text-vault-bright truncate">{it.title}</p>
                {it.tags.map((t) => <span key={t} className="badge">{t}</span>)}
              </div>
              <p className="text-[12px] font-mono text-vault-muted truncate">
                {revealed[it.id] ? (decrypted[it.id] ?? "…") : "•".repeat(Math.min(20, (decrypted[it.id] ?? "").length || 10))}
              </p>
            </div>
            <button onClick={() => setRevealed((r) => ({ ...r, [it.id]: !r[it.id] }))} className="text-[11.5px] text-vault-muted hover:text-vault-bright shrink-0">
              {revealed[it.id] ? "ocultar" : "revelar"}
            </button>
            <Button size="sm" onClick={() => copy(decrypted[it.id] ?? "")}><Copy size={13} /></Button>
            <button onClick={() => removeItem(it.id)} className="text-vault-muted hover:text-vault-bright">
              <Trash2 size={14} />
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}
