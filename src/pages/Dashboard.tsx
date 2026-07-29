import { KeyRound, Fingerprint, ShieldCheck, Clock, ArrowUpRight, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useAppStore } from "@/store/useAppStore";
import { useHistoryStore } from "@/store/useHistoryStore";
import { useState, useEffect } from "react";
import { CHANGELOG, CHANGE_TYPE_LABEL, CURRENT_VERSION } from "@/lib/changelog";

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <Card className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-vault-muted">{icon}</span>
      </div>
      <div>
        <p className="text-2xl font-semibold text-vault-bright mono-num">{value}</p>
        <p className="text-[13px] text-vault-muted mt-0.5">{label}</p>
      </div>
    </Card>
  );
}

function ShortcutCard({ title, desc, route }: { title: string; desc: string; route: import("@/store/useAppStore").Route }) {
  const setRoute = useAppStore((s) => s.setRoute);
  return (
    <button
      onClick={() => setRoute(route)}
      className="text-left card card-interactive p-5 hover:border-[var(--border-hover)] transition-colors group focus-ring"
    >
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-medium text-vault-bright">{title}</p>
        <ArrowUpRight size={15} className="text-vault-muted group-hover:text-vault-bright transition-colors" />
      </div>
      <p className="text-[12.5px] text-vault-muted mt-1.5">{desc}</p>
    </button>
  );
}

export function Dashboard() {
  const { stats, setRoute } = useAppStore();
  const entries = useHistoryStore((s) => s.entries);
  const [version, setVersion] = useState(CURRENT_VERSION);

  useEffect(() => {
    window.vault?.app.getVersion().then(setVersion);
  }, []);

  const lastEntry = entries[0];
  const latestChanges = CHANGELOG[0].entries.slice(0, 4);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-[22px] font-semibold text-vault-bright tracking-tight">Bem-vindo à VAULT</h2>
        <p className="text-[13.5px] text-vault-muted mt-1">
          Tudo processado localmente. Nenhum dado sai do seu computador.
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Passwords geradas" value={stats.passwordsGenerated} icon={<KeyRound size={18} />} />
        <StatCard label="Códigos criados" value={stats.codesGenerated} icon={<Fingerprint size={18} />} />
        <StatCard label="Versão" value={`v${version}`} icon={<Sparkles size={18} />} />
        <StatCard
          label="Última geração"
          value={lastEntry ? new Date(lastEntry.createdAt).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }) : "—"}
          icon={<Clock size={18} />}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck size={15} className="accent-text" />
            <p className="text-[13.5px] font-medium text-vault-text">Estado do sistema</p>
          </div>
          <Card className="p-5 grid grid-cols-2 gap-y-4">
            {[
              ["Modo offline", "Ativo"],
              ["Telemetria", "Desativada"],
              ["Tracking", "Nenhum"],
              ["Encriptação", "AES-256-GCM"]
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-[11px] text-vault-muted uppercase tracking-wide">{k}</p>
                <p className="text-[13.5px] text-vault-bright font-medium mt-0.5">{v}</p>
              </div>
            ))}
          </Card>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={15} className="accent-text" />
            <p className="text-[13.5px] font-medium text-vault-text">Novidades</p>
          </div>
          <Card className="p-0 divide-y divide-[var(--border)]">
            {latestChanges.map((c, i) => (
              <div key={i} className="p-3.5">
                <div className="flex items-center gap-2 mb-1">
                  <span className="badge">{c.category}</span>
                  <span className="text-[10.5px] text-vault-muted">{CHANGE_TYPE_LABEL[c.type]}</span>
                </div>
                <p className="text-[12px] text-vault-subtle leading-snug">{c.description}</p>
              </div>
            ))}
            <button onClick={() => setRoute("updates")} className="w-full p-3 text-[12.5px] accent-text hover:bg-white/[0.04] transition-colors">
              Ver histórico completo →
            </button>
          </Card>
        </div>
      </div>

      <div>
        <p className="text-[13.5px] font-medium text-vault-text mb-3">Atalhos rápidos</p>
        <div className="grid grid-cols-3 gap-4">
          <ShortcutCard title="Gerar Password" desc="Configuração completa e cópia instantânea" route="password" />
          <ShortcutCard title="Verificar Fugas" desc="Confirme se uma password já foi comprometida" route="leakcheck" />
          <ShortcutCard title="Abrir Vault" desc="Aceda ao seu cofre local encriptado" route="vault" />
        </div>
      </div>
    </div>
  );
}
