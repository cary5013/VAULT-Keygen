export interface StrengthResult {
  entropyBits: number;
  score: 0 | 1 | 2 | 3 | 4; // muito fraca -> muito forte
  label: string;
  crackTimeOffline: string;
  crackTimeOnline: string;
  suggestions: string[];
  poolSize: number;
}

function estimatePoolSize(password: string): number {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 33;
  return pool || 1;
}

function formatDuration(seconds: number): string {
  if (seconds < 1) return "instantâneo";
  const units: [string, number][] = [
    ["século", 3153600000],
    ["ano", 31536000],
    ["mês", 2592000],
    ["dia", 86400],
    ["hora", 3600],
    ["minuto", 60],
    ["segundo", 1]
  ];
  for (const [name, secs] of units) {
    if (seconds >= secs) {
      const value = Math.round(seconds / secs);
      return `${value.toLocaleString("pt-PT")} ${name}${value > 1 ? "s" : ""}`;
    }
  }
  return "instantâneo";
}

const COMMON_PATTERNS = [/^123/, /password/i, /qwerty/i, /admin/i, /(.)\1{3,}/, /^[a-z]+$/, /^[0-9]+$/];

export function analyzeStrength(password: string): StrengthResult {
  if (!password) {
    return {
      entropyBits: 0,
      score: 0,
      label: "Vazia",
      crackTimeOffline: "instantâneo",
      crackTimeOnline: "instantâneo",
      suggestions: ["Introduza uma password para analisar."],
      poolSize: 0
    };
  }

  const poolSize = estimatePoolSize(password);
  let entropyBits = password.length * Math.log2(poolSize);

  const suggestions: string[] = [];
  let penalty = 0;

  for (const pattern of COMMON_PATTERNS) {
    if (pattern.test(password)) {
      penalty += 8;
    }
  }
  if (penalty > 0) suggestions.push("Evite padrões comuns e repetições previsíveis.");

  if (password.length < 12) suggestions.push("Aumente o comprimento para pelo menos 16 caracteres.");
  if (!/[A-Z]/.test(password)) suggestions.push("Adicione letras maiúsculas.");
  if (!/[0-9]/.test(password)) suggestions.push("Adicione números.");
  if (!/[^a-zA-Z0-9]/.test(password)) suggestions.push("Adicione símbolos para aumentar a entropia.");

  entropyBits = Math.max(0, entropyBits - penalty);

  // Ataque offline rapido (hash lento, ~10k tentativas/seg) vs online (~10/seg com rate limit)
  const guessesOffline = Math.pow(2, entropyBits) / 2;
  const crackTimeOffline = formatDuration(guessesOffline / 10_000);
  const crackTimeOnline = formatDuration(guessesOffline / 10);

  let score: StrengthResult["score"] = 0;
  let label = "Muito fraca";
  if (entropyBits >= 100) { score = 4; label = "Muito forte"; }
  else if (entropyBits >= 70) { score = 3; label = "Forte"; }
  else if (entropyBits >= 45) { score = 2; label = "Razoável"; }
  else if (entropyBits >= 25) { score = 1; label = "Fraca"; }

  if (suggestions.length === 0) suggestions.push("Excelente! Esta password está bem construída.");

  return { entropyBits: Math.round(entropyBits * 10) / 10, score, label, crackTimeOffline, crackTimeOnline, suggestions, poolSize };
}

// Password Evolution: mostra o impacto incremental de cada melhoria
export function evolutionSteps(base: string): { label: string; password: string; entropy: number }[] {
  const steps: { label: string; password: string }[] = [
    { label: "Original", password: base },
    { label: "+ Maiúscula", password: base.length ? base[0].toUpperCase() + base.slice(1) : base },
    { label: "+ Número", password: base + Math.floor(Math.random() * 90 + 10) },
    { label: "+ Símbolo", password: base + "!" },
    { label: "+ Comprimento", password: base + "Xk9" }
  ];
  return steps.map((s) => ({ ...s, entropy: analyzeStrength(s.password).entropyBits }));
}
