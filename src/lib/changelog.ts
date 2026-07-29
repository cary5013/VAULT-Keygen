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
    version: "1.3.0",
    date: "2026-07-28T18:40:00Z",
    title: "Central de Atualizações, HMAC e Vault com etiquetas",
    entries: [
      { category: "Sistema", type: "feature", description: "Nova categoria \"Atualizações\" com histórico interno detalhado por versão, categoria e hora, e verificação de atualização externa via GitHub Releases." },
      { category: "Hashing", type: "feature", description: "Adicionado gerador HMAC (HMAC-SHA256/SHA512) com chave secreta, além dos algoritmos já existentes." },
      { category: "Vault", type: "feature", description: "Itens do cofre passam a suportar etiquetas (tags) e pesquisa por título, tipo ou etiqueta." },
      { category: "API & Chaves", type: "feature", description: "Adicionados formatos de chave no estilo Stripe (sk_live_/pk_test_) e chave de webhook (whsec_)." },
      { category: "Password Generator", type: "feature", description: "Adicionados presets rápidos (Wi-Fi, Banca, Jogos, PIN) que ajustam a configuração num clique." },
      { category: "Dashboard", type: "improvement", description: "Novo painel \"Novidades\" com as últimas alterações relevantes retiradas diretamente do changelog." },
      { category: "Definições", type: "feature", description: "Adicionado painel de atalhos de teclado, estatísticas de armazenamento local e opção de reset total da aplicação." }
    ]
  },
  {
    version: "1.2.0",
    date: "2026-07-28T12:15:00Z",
    title: "Redesign profissional e Policy Builder",
    entries: [
      { category: "Design", type: "improvement", description: "Substituído o estilo \"Liquid Glass\" translúcido por um design flat profissional (superfícies sólidas, bordas nítidas, elevação subtil no hover)." },
      { category: "Sistema", type: "feature", description: "Rebranding para \"VAULT KeyGen — by VAULT Interactive\", com assinatura na sidebar e definições." },
      { category: "Segurança", type: "feature", description: "Nova categoria Password Policy Builder: criação, teste em tempo real, exportação e importação de políticas de password, com 4 modelos prontos." },
      { category: "Sistema", type: "feature", description: "Sistema de notificações (toasts) para feedback de ações como copiar, substituindo texto solto por página." },
      { category: "Random Generator", type: "fix", description: "Corrigido o componente de linha (Row) que era recriado a cada render, causando desmontagem/remontagem constante e a sensação de botões que não respondiam." }
    ]
  },
  {
    version: "1.1.0",
    date: "2026-07-27T19:20:00Z",
    title: "Liquid Glass e cor de destaque",
    entries: [
      { category: "Design", type: "improvement", description: "Redesign completo no estilo \"Liquid Glass\" (iOS): painéis translúcidos, blur pronunciado, cantos squircle, animações spring." },
      { category: "Definições", type: "feature", description: "Adicionada cor de destaque (accent) configurável com 10 tons, aplicada em tempo real a toda a interface." }
    ]
  },
  {
    version: "1.0.0",
    date: "2026-07-27T17:15:00Z",
    title: "Lançamento inicial",
    entries: [
      { category: "Sistema", type: "feature", description: "Primeira versão da VAULT KeyGen: Electron + React + TypeScript + Vite + TailwindCSS + Zustand." },
      { category: "Password Generator", type: "feature", description: "Geração de passwords com comprimento, símbolos, emoji, unicode, lote, histórico e favoritos." },
      { category: "Passphrase", type: "feature", description: "Geração de passphrases/diceware em Português e Inglês." },
      { category: "Username Generator", type: "feature", description: "Sugestões de username para Discord, Steam, GitHub, Instagram, TikTok, Kick, YouTube, Twitch e X." },
      { category: "API & Chaves", type: "feature", description: "Geração de JWT secrets, tokens de API, OAuth secrets, session IDs, UUID/GUID, license e activation keys." },
      { category: "Hashing", type: "feature", description: "MD5, SHA1, SHA256, SHA512, Bcrypt e Argon2id." },
      { category: "Encoding", type: "feature", description: "Base64, URL, HEX, ASCII, Binary e Unicode, com codificação e decodificação." },
      { category: "QR Code", type: "feature", description: "Geração de QR Code com exportação em PNG e SVG." },
      { category: "Segurança", type: "feature", description: "Análise de força de password com entropia, tempo estimado de quebra e Password Evolution." },
      { category: "Segurança", type: "feature", description: "Verificação de fugas de dados via HIBP, usando k-anonimato (só 5 caracteres do hash são enviados)." },
      { category: "Vault", type: "feature", description: "Cofre local com AES-256-GCM e derivação PBKDF2 (200 000 iterações) para passwords, PIN, licenças e chaves." },
      { category: "Privacidade", type: "feature", description: "Clipboard manager com expiração automática e notas seguras encriptadas localmente." }
    ]
  }
];

export const CURRENT_VERSION = CHANGELOG[0].version;
