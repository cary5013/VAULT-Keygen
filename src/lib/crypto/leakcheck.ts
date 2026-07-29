// Verificacao de fugas de dados usando o modelo k-Anonymity da API "Pwned Passwords".
// So os primeiros 5 caracteres do hash SHA-1 sao enviados. A password real NUNCA sai da maquina.

async function sha1Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-1", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export interface LeakCheckResult {
  breached: boolean;
  count: number;
  checkedPrefix: string;
}

export async function checkPasswordLeak(password: string): Promise<LeakCheckResult> {
  if (!password) throw new Error("Password vazia.");

  const hash = await sha1Hex(password);
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);

  const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
    headers: { "Add-Padding": "true" }
  });

  if (!response.ok) throw new Error("Não foi possível contactar o serviço de verificação.");

  const text = await response.text();
  const lines = text.split("\n");

  for (const line of lines) {
    const [lineSuffix, countStr] = line.trim().split(":");
    if (lineSuffix === suffix) {
      return { breached: true, count: parseInt(countStr, 10), checkedPrefix: prefix };
    }
  }

  return { breached: false, count: 0, checkedPrefix: prefix };
}
