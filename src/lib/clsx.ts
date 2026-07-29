export type ClassValue = string | number | false | null | undefined | ClassValue[];

export function clsx(...inputs: ClassValue[]): string {
  const out: string[] = [];
  const walk = (input: ClassValue) => {
    if (!input) return;
    if (Array.isArray(input)) return input.forEach(walk);
    out.push(String(input));
  };
  inputs.forEach(walk);
  return out.join(" ");
}
