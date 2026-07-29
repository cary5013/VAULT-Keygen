function randomBytes(n: number): Uint8Array {
  const arr = new Uint8Array(n);
  crypto.getRandomValues(arr);
  return arr;
}

function toHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function toBase64Url(bytes: Uint8Array): string {
  const bin = String.fromCharCode(...bytes);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function generateUUIDv4(): string {
  return crypto.randomUUID();
}

export function generateGUID(): string {
  // GUID e UUID sao formatalmente identicos; mantido para nomenclatura Windows
  return generateUUIDv4().toUpperCase();
}

export function generateRandomHex(bytes = 32): string {
  return toHex(randomBytes(bytes));
}

export function generateApiToken(bytes = 32): string {
  return "vk_" + toBase64Url(randomBytes(bytes));
}

// Formatos de chave populares no estilo de plataformas SaaS (Stripe e semelhantes),
// úteis para preencher ambientes de teste e desenvolvimento local.
export function generateSaasSecretKey(env: "live" | "test" = "test"): string {
  return `sk_${env}_${toBase64Url(randomBytes(24)).replace(/[-_]/g, "").slice(0, 32)}`;
}
export function generateSaasPublicKey(env: "live" | "test" = "test"): string {
  return `pk_${env}_${toBase64Url(randomBytes(24)).replace(/[-_]/g, "").slice(0, 32)}`;
}
export function generateWebhookSecret(): string {
  return `whsec_${toBase64Url(randomBytes(32)).replace(/[-_]/g, "").slice(0, 40)}`;
}

export function generateJwtSecret(bytes = 64): string {
  return toBase64Url(randomBytes(bytes));
}

export function generateOAuthSecret(): string {
  return toBase64Url(randomBytes(32));
}

export function generateSessionId(): string {
  return toHex(randomBytes(24));
}

export function generateLicenseKey(groups = 5, groupLen = 5): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = () => chars[randomBytes(1)[0] % chars.length];
  return Array.from({ length: groups }, () =>
    Array.from({ length: groupLen }, pick).join("")
  ).join("-");
}

export function generateActivationKey(): string {
  return generateLicenseKey(4, 4);
}

export function generateMacAddress(): string {
  const bytes = randomBytes(6);
  bytes[0] = (bytes[0] & 0xfe) | 0x02; // bit local admin, unicast
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join(":").toUpperCase();
}

export function generateIPv4(): string {
  const b = randomBytes(4);
  return [...b].map((x) => x % 256).join(".");
}

export function generateIPv6(): string {
  const groups = Array.from({ length: 8 }, () => toHex(randomBytes(2)));
  return groups.join(":");
}

export function generateRandomNumber(min: number, max: number): number {
  const range = max - min + 1;
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / range) * range;
  let v: number;
  do { crypto.getRandomValues(arr); v = arr[0]; } while (v >= limit);
  return min + (v % range);
}

const COLOR_HEX = () => "#" + toHex(randomBytes(3));

export function generateRandomColor(): { hex: string; rgb: string } {
  const hex = COLOR_HEX();
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { hex, rgb: `rgb(${r}, ${g}, ${b})` };
}

export function generateRandomDate(startYear = 1990, endYear = 2035): string {
  const start = new Date(startYear, 0, 1).getTime();
  const end = new Date(endYear, 11, 31).getTime();
  const t = generateRandomNumber(start, end);
  return new Date(t).toISOString().slice(0, 10);
}

const FIRST_NAMES = ["Mara","Tiago","Ines","Bruno","Sofia","Diogo","Lara","Rui","Carla","Nuno"];
const LAST_NAMES = ["Silva","Costa","Ferreira","Pereira","Santos","Marques","Cardoso","Teixeira"];

export function generateRandomName(): string {
  const f = FIRST_NAMES[generateRandomNumber(0, FIRST_NAMES.length - 1)];
  const l = LAST_NAMES[generateRandomNumber(0, LAST_NAMES.length - 1)];
  return `${f} ${l}`;
}

const LOREM_WORDS = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua".split(" ");

export function generateLoremIpsum(words = 30): string {
  return Array.from({ length: words }, () => LOREM_WORDS[generateRandomNumber(0, LOREM_WORDS.length - 1)]).join(" ") + ".";
}

export function generateRandomJson(depth = 1): Record<string, unknown> {
  const obj: Record<string, unknown> = {
    id: generateUUIDv4(),
    name: generateRandomName(),
    value: generateRandomNumber(1, 1000),
    active: generateRandomNumber(0, 1) === 1
  };
  if (depth > 0) obj.meta = generateRandomJson(depth - 1);
  return obj;
}
