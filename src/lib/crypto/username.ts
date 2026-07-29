export type Platform =
  | "discord" | "steam" | "github" | "instagram" | "tiktok" | "kick" | "youtube" | "twitch" | "x";

const ADJECTIVES = [
  "Shadow","Cipher","Ghost","Silent","Rogue","Nova","Void","Static","Cryptic","Vivid",
  "Obsidian","Astral","Frozen","Lunar","Iron","Neon","Quiet","Sharp","Hollow","Prime"
];
const NOUNS = [
  "Fox","Wolf","Raven","Falcon","Byte","Nomad","Pixel","Drift","Ember","Circuit",
  "Echo","Comet","Blade","Signal","Anchor","Vortex","Nexus","Cinder","Relic","Zephyr"
];

const PLATFORM_RULES: Record<Platform, { maxLen: number; allowSymbols: boolean; suffixStyle: "numbers" | "underscore" | "dot" }> = {
  discord: { maxLen: 32, allowSymbols: false, suffixStyle: "underscore" },
  steam: { maxLen: 20, allowSymbols: false, suffixStyle: "numbers" },
  github: { maxLen: 39, allowSymbols: false, suffixStyle: "dot" },
  instagram: { maxLen: 30, allowSymbols: false, suffixStyle: "dot" },
  tiktok: { maxLen: 24, allowSymbols: false, suffixStyle: "underscore" },
  kick: { maxLen: 25, allowSymbols: false, suffixStyle: "underscore" },
  youtube: { maxLen: 30, allowSymbols: false, suffixStyle: "dot" },
  twitch: { maxLen: 25, allowSymbols: false, suffixStyle: "underscore" },
  x: { maxLen: 15, allowSymbols: false, suffixStyle: "numbers" }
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

export function generateUsername(platform: Platform, withNumber = true): string {
  const rule = PLATFORM_RULES[platform];
  const adj = ADJECTIVES[secureRandomInt(ADJECTIVES.length)];
  const noun = NOUNS[secureRandomInt(NOUNS.length)];

  let base = `${adj}${noun}`;
  if (withNumber) {
    const num = secureRandomInt(9999);
    const sep = rule.suffixStyle === "underscore" ? "_" : rule.suffixStyle === "dot" ? "." : "";
    base = `${adj}${sep}${noun}${num}`;
  }

  return base.slice(0, rule.maxLen);
}

export function generateUsernameBatch(platform: Platform, count = 8): string[] {
  const set = new Set<string>();
  while (set.size < count) set.add(generateUsername(platform));
  return [...set];
}
