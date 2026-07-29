// Motor de geracao de passwords. Usa exclusivamente crypto.getRandomValues (CSPRNG).
// Nunca usa Math.random para material de seguranca.

const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?/|~",
  similar: "il1Lo0O",
  ambiguous: "{}[]()/\\'\"`~,;:.<>"
};

const EMOJI_POOL = [
  "🔒", "🛡️", "🗝️", "⚙️", "✨", "🔥", "🌙", "⭐", "💠", "🔷", "🔶", "🌀", "🧩", "🪐", "🔺"
];

export interface PasswordOptions {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  emoji: boolean;
  unicode: boolean;
  avoidSimilar: boolean;
  avoidAmbiguous: boolean;
  mustIncludeEach: boolean;
}

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 20,
  lower: true,
  upper: true,
  digits: true,
  symbols: true,
  emoji: false,
  unicode: false,
  avoidSimilar: true,
  avoidAmbiguous: false,
  mustIncludeEach: true
};

function secureRandomInt(maxExclusive: number): number {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
  let value: number;
  do {
    crypto.getRandomValues(array);
    value = array[0];
  } while (value >= limit);
  return value % maxExclusive;
}

function secureShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildCharPool(opts: PasswordOptions): { pool: string; required: string[] } {
  let pool = "";
  const required: string[] = [];

  const addSet = (set: string, use: boolean) => {
    if (!use) return;
    let s = set;
    if (opts.avoidSimilar) {
      s = [...s].filter((c) => !SETS.similar.includes(c)).join("");
    }
    if (opts.avoidAmbiguous) {
      s = [...s].filter((c) => !SETS.ambiguous.includes(c)).join("");
    }
    pool += s;
    if (s.length) required.push(s);
  };

  addSet(SETS.lower, opts.lower);
  addSet(SETS.upper, opts.upper);
  addSet(SETS.digits, opts.digits);
  addSet(SETS.symbols, opts.symbols);

  if (opts.unicode) {
    // Faixa segura de simbolos unicode imprimiveis (evita combinantes/controlo)
    const unicodeChars = Array.from({ length: 40 }, (_, i) =>
      String.fromCodePoint(0x2600 + i)
    ).join("");
    pool += unicodeChars;
    required.push(unicodeChars);
  }

  if (opts.emoji) {
    pool += EMOJI_POOL.join("");
    required.push(EMOJI_POOL.join(""));
  }

  return { pool, required };
}

export function generatePassword(opts: PasswordOptions): string {
  const { pool, required } = buildCharPool(opts);
  if (!pool.length) throw new Error("Selecione pelo menos um conjunto de caracteres.");

  const poolChars = [...pool];
  const length = Math.max(4, Math.min(256, opts.length));

  const result: string[] = [];

  if (opts.mustIncludeEach) {
    for (const set of required) {
      if (result.length >= length) break;
      const chars = [...set];
      result.push(chars[secureRandomInt(chars.length)]);
    }
  }

  while (result.length < length) {
    result.push(poolChars[secureRandomInt(poolChars.length)]);
  }

  return secureShuffle(result).join("");
}

export function generateMultiple(opts: PasswordOptions, count: number): string[] {
  const n = Math.max(1, Math.min(500, count));
  return Array.from({ length: n }, () => generatePassword(opts));
}
