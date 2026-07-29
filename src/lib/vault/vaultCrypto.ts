// Todo o conteudo do Vault e cifrado localmente com AES-256-GCM.
// A chave de encriptacao deriva da master password do utilizador via PBKDF2 (200k iteracoes).
// Nada disto e enviado para qualquer servidor.

const PBKDF2_ITERATIONS = 200_000;

async function deriveKey(masterPassword: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey("raw", enc.encode(masterPassword), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export interface EncryptedBlob {
  ciphertext: string; // base64
  iv: string; // base64
  salt: string; // base64
}

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}
function fromBase64(str: string): Uint8Array {
  return new Uint8Array([...atob(str)].map((c) => c.charCodeAt(0)));
}

export async function encryptData(masterPassword: string, plaintext: string): Promise<EncryptedBlob> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(masterPassword, salt);

  const encoded = new TextEncoder().encode(plaintext);
  const cipherBuffer = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, encoded);

  return {
    ciphertext: toBase64(new Uint8Array(cipherBuffer)),
    iv: toBase64(iv),
    salt: toBase64(salt)
  };
}

export async function decryptData(masterPassword: string, blob: EncryptedBlob): Promise<string> {
  const salt = fromBase64(blob.salt);
  const iv = fromBase64(blob.iv);
  const key = await deriveKey(masterPassword, salt);

  const cipherBytes = fromBase64(blob.ciphertext);
  const plainBuffer = await crypto.subtle.decrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, cipherBytes as BufferSource);
  return new TextDecoder().decode(plainBuffer);
}

// Hash da master password apenas para validacao local (nunca guarda a password em texto simples)
export async function hashMasterPassword(masterPassword: string, salt: Uint8Array): Promise<string> {
  const key = await deriveKey(masterPassword, salt);
  const raw = await crypto.subtle.exportKey("raw", key);
  return toBase64(new Uint8Array(raw));
}

export function generateSalt(): string {
  return toBase64(crypto.getRandomValues(new Uint8Array(16)));
}
