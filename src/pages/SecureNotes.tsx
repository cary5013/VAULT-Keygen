import { useEffect, useState } from "react";
import { Lock, Plus, Trash2, Search, Unlock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Controls";
import { useVaultStore } from "@/store/useVaultStore";
import type { VaultItem } from "@/types";

const CATEGORIES = ["Geral", "Trabalho", "Pessoal", "Financeiro"] as const;

export function SecureNotes() {
  const { items, hasMasterPassword, isUnlocked, masterPassword, setupMasterPassword, unlock, addItem, decryptItem, removeItem } = useVaultStore();
  const [master, setMaster] = useState("");
  const [confirmMaster, setConfirmMaster] = useState("");
  const [unlockError, setUnlockError] = useState("");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [content, setContent] = useState("");
  const [query, setQuery] = useState("");
  const [decrypted, setDecrypted] = useState<Record<string, string>>({});

  const notes = items.filter((i) => i.type === "note");

  useEffect(() => {
    if (!isUnlocked) return;
    (async () => {
      const map: Record<string, string> = {};
      for (const n of notes) {
        try { map[n.id] = await decryptItem(n); } catch { /* ignore */ }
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
            Esta password protege todo o conteúdo do seu cofre (notas, licenças, chaves). Nunca é enviada nem guardada em texto simples — se a perder, o conteúdo não pode ser recuperado.
          </p>
          <div className="space-y-3">
            <Input type="password" placeholder="Master password" value={master} onChange={(e) => setMaster(e.target.value)} />
            <Input type="password" placeholder="Confirmar master password" value={confirmMaster} onChange={(e) => setConfirmMaster(e.target.value)} />
            <Button
              className="w-full"
              variant="primary"
              disabled={!master || master !== confirmMaster}
              onClick={() => setupMasterPassword(master)}
            >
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
          <Input
            type="password"
            placeholder="Master password"
            value={master}
            onChange={(e) => setMaster(e.target.value)}
            onKeyDown={async (e) => {
              if (e.key !== "Enter") return;
              const ok = await unlock(master);
              setUnlockError(ok ? "" : "Password incorreta.");
            }}
            className="mb-3"
          />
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

  const filtered = notes.filter((n) => !query || n.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="grid grid-cols-3 gap-6">
      <Card className="p-5 col-span-1 h-fit">
        <p className="text-[13.5px] font-medium text-vault-text mb-3">Nova nota</p>
        <div className="space-y-3">
          <Input placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`h-7 px-2.5 rounded-md text-[11.5px] border transition-colors ${category === c ? "accent-selected" : "border-white/10 text-vault-subtle"}`}
              >
                {c}
              </button>
            ))}
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            placeholder="Conteúdo da nota…"
            className="w-full rounded-xl bg-black/40 border border-white/10 p-3 text-[13px] text-vault-text focus-ring resize-none"
          />
          <Button
            className="w-full"
            variant="primary"
            disabled={!title || !content}
            onClick={async () => {
              await addItem(`${category} · ${title}`, "note", content);
              setTitle(""); setContent("");
            }}
          >
            <Plus size={14} /> Guardar nota encriptada
          </Button>
        </div>
      </Card>

      <div className="col-span-2 space-y-4">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-vault-muted" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pesquisar notas…" className="pl-8" />
        </div>

        <div className="space-y-3">
          {filtered.length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-[13px] text-vault-muted">Sem notas guardadas.</p>
            </Card>
          )}
          {filtered.map((n: VaultItem) => (
            <Card key={n.id} className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[13.5px] font-medium text-vault-bright">{n.title}</p>
                <button onClick={() => removeItem(n.id)} className="text-vault-muted hover:text-vault-bright">
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="text-[12.5px] text-vault-subtle whitespace-pre-wrap">{decrypted[n.id] ?? "A desencriptar…"}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
