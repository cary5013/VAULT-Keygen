import { useEffect, useState } from "react";
import {
  Sparkles, Wrench, ShieldCheck, TrendingUp, DownloadCloud, RotateCw,
  CheckCircle2, ExternalLink, Search
} from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Controls";
import { CHANGELOG, CHANGE_TYPE_LABEL, CURRENT_VERSION, type ChangeType } from "@/lib/changelog";
import type { UpdaterStatus } from "../../electron/preload";

const TYPE_ICON: Record<ChangeType, React.ReactNode> = {
  feature: <Sparkles size={13} />,
  fix: <Wrench size={13} />,
  improvement: <TrendingUp size={13} />,
  security: <ShieldCheck size={13} />
};

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("pt-PT", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function ExternalUpdatePanel() {
  const [status, setStatus] = useState<UpdaterStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    setIsElectron(!!window.vault);
    if (!window.vault?.updater) return;
    return window.vault.updater.onStatus((s) => {
      setStatus(s);
      if (s.state !== "checking") setChecking(false);
    });
  }, []);

  const check = () => {
    setChecking(true);
    window.vault?.updater.check();
    if (!window.vault) setTimeout(() => setChecking(false), 900);
  };

  return (
    <Card tinted className="p-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <DownloadCloud size={17} className="accent-text" />
            <p className="text-[15px] font-semibold text-vault-bright">Atualização externa (comunidade)</p>
          </div>
          <p className="text-[13px] text-vault-muted max-w-md">
            A VAULT KeyGen distribui novas versões publicamente via GitHub Releases. Qualquer pessoa da comunidade
            pode verificar, descarregar e instalar a versão mais recente — dentro da app ou manualmente.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge">v{CURRENT_VERSION} instalada</span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button variant="primary" onClick={check} disabled={checking}>
          {checking ? <RotateCw size={14} className="animate-spin" /> : <RotateCw size={14} />}
          {checking ? "A verificar…" : "Verificar atualizações agora"}
        </Button>
        <Button
          variant="secondary"
          onClick={() => window.open("https://github.com/SEU_UTILIZADOR_GITHUB/vault-keygen/releases", "_blank")}
        >
          <ExternalLink size={14} /> Ver releases no GitHub
        </Button>
      </div>

      {!isElectron && (
        <p className="text-[12px] text-vault-muted mt-4">
          Está a ver esta página em pré-visualização web — a verificação real de atualizações só está disponível na aplicação Electron instalada.
        </p>
      )}

      {status && (
        <div className="mt-5 pt-5 border-t border-[var(--border)]">
          {status.state === "checking" && <p className="text-[13px] text-vault-muted">A contactar o servidor de atualizações…</p>}
          {status.state === "not-available" && (
            <p className="text-[13px] text-vault-text flex items-center gap-2">
              <CheckCircle2 size={15} className="accent-text" /> Já tem a versão mais recente instalada.
            </p>
          )}
          {status.state === "available" && (
            <div className="flex items-center justify-between flex-wrap gap-3">
              <p className="text-[13px] text-vault-text">
                Nova versão <strong>{status.version}</strong> disponível
                {status.size ? ` · ${(status.size / (1024 * 1024)).toFixed(1)} MB` : ""}
              </p>
              <Button size="sm" onClick={() => window.vault?.updater.download()}>Descarregar agora</Button>
            </div>
          )}
          {status.state === "downloading" && (
            <div>
              <p className="text-[13px] text-vault-muted mb-2">A transferir atualização… {status.percent}%</p>
              <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${status.percent}%`, background: "var(--accent)" }} />
              </div>
            </div>
          )}
          {status.state === "downloaded" && (
            <div className="flex items-center justify-between flex-wrap gap-3">
              <p className="text-[13px] text-vault-text">Versão {status.version} pronta a instalar.</p>
              <Button size="sm" onClick={() => window.vault?.updater.install()}>Reiniciar e instalar</Button>
            </div>
          )}
          {status.state === "error" && <p className="text-[13px] text-vault-muted">Erro ao verificar: {status.message}</p>}
        </div>
      )}
    </Card>
  );
}

export function UpdatesPage() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ChangeType | "all">("all");

  const filtered = CHANGELOG.map((v) => ({
    ...v,
    entries: v.entries.filter((e) => {
      const matchesQuery = !query ||
        e.description.toLowerCase().includes(query.toLowerCase()) ||
        e.category.toLowerCase().includes(query.toLowerCase());
      const matchesType = typeFilter === "all" || e.type === typeFilter;
      return matchesQuery && matchesType;
    })
  })).filter((v) => v.entries.length > 0);

  return (
    <div className="space-y-6">
      <ExternalUpdatePanel />

      <Card>
        <CardHeader
          title="Histórico interno de alterações"
          subtitle="Cada categoria da app, com data, hora e o que mudou exatamente"
        />
        <div className="px-5 pb-5 flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-vault-muted" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pesquisar por categoria ou descrição…" className="pl-8 h-9 text-[13px]" />
          </div>
          <div className="flex gap-1.5">
            {(["all", "feature", "fix", "improvement", "security"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`btn btn-sm ${typeFilter === t ? "accent-selected" : ""}`}
              >
                {t === "all" ? "Tudo" : CHANGE_TYPE_LABEL[t]}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="space-y-6">
        {filtered.map((v) => (
          <div key={v.version} className="relative pl-6">
            <div className="absolute left-0 top-1.5 h-3 w-3 rounded-full" style={{ background: "var(--accent)" }} />
            <div className="absolute left-[5px] top-5 bottom-[-24px] w-px bg-[var(--border)]" />

            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <span className="badge badge-accent">v{v.version}</span>
              <p className="text-[14px] font-semibold text-vault-bright">{v.title}</p>
              <span className="text-[12px] text-vault-muted">{formatDateTime(v.date)}</span>
            </div>

            <Card className="p-0 divide-y divide-[var(--border)]">
              {v.entries.map((e, i) => (
                <div key={i} className="flex items-start gap-3 p-4">
                  <span className="mt-0.5 accent-text shrink-0">{TYPE_ICON[e.type]}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="badge">{e.category}</span>
                      <span className="text-[11px] text-vault-muted">{CHANGE_TYPE_LABEL[e.type]}</span>
                    </div>
                    <p className="text-[13px] text-vault-text">{e.description}</p>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        ))}
        {filtered.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-[13px] text-vault-muted">Nenhuma alteração encontrada para este filtro.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
