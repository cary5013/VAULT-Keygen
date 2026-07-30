export type ChangeType = "feature" | "fix" | "improvement" | "security";

export interface ChangelogEntry {
  category: string;
  type: ChangeType;
  description: string;
}

export interface ChangelogVersion {
  version: string;
  date: string; // ISO
  title: string;
  entries: ChangelogEntry[];
}

export const CHANGE_TYPE_LABEL: Record<ChangeType, string> = {
  feature: "Nova funcionalidade",
  fix: "Correção",
  improvement: "Melhoria",
  security: "Segurança"
};

// Histórico real deste projeto, entrada a entrada — atualizado a cada iteração.
export const CHANGELOG: ChangelogVersion[] = [
  {
    version: "1.0.0",
    date: "2026-07-27T17:15:00Z",
    title: "Lançamento inicial",
    entries: [
      { category: "Sistema", type: "feature", description: "Primeira versão da VAULT KeyGen: Electron + React + TypeScript + Vite + TailwindCSS + Zustand." },
      { category: "Password Generator", type: "feature", description: "Geração de passwords com comprimento, símbolos, emoji, unicode, lote, histórico e favoritos." },
    ]
  }
];

export const CURRENT_VERSION = CHANGELOG[0].version;
