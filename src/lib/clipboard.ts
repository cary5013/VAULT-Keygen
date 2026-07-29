import { useToastStore } from "@/store/useToastStore";

export async function copyToClipboard(value: string, label = "Copiado para a área de transferência"): Promise<void> {
  if (!value) return;
  try {
    await navigator.clipboard.writeText(value);
    useToastStore.getState().push(label, "success");
  } catch {
    useToastStore.getState().push("Não foi possível copiar", "error");
  }
}
