export interface AccentColor {
  id: string;
  label: string;
  hex: string;
  ink: string; // cor de texto/ícone sobre o accent
}

export const ACCENT_COLORS: AccentColor[] = [
  { id: "graphite", label: "Grafite", hex: "#FFFFFF", ink: "#0A0A0B" },
  { id: "blue", label: "Azul", hex: "#0A84FF", ink: "#FFFFFF" },
  { id: "indigo", label: "Índigo", hex: "#5E5CE6", ink: "#FFFFFF" },
  { id: "purple", label: "Roxo", hex: "#BF5AF2", ink: "#FFFFFF" },
  { id: "pink", label: "Rosa", hex: "#FF375F", ink: "#FFFFFF" },
  { id: "red", label: "Vermelho", hex: "#FF453A", ink: "#FFFFFF" },
  { id: "orange", label: "Laranja", hex: "#FF9F0A", ink: "#0A0A0B" },
  { id: "yellow", label: "Amarelo", hex: "#FFD60A", ink: "#0A0A0B" },
  { id: "green", label: "Verde", hex: "#32D74B", ink: "#0A0A0B" },
  { id: "teal", label: "Azul-piscina", hex: "#64D2FF", ink: "#0A0A0B" }
];

export const DEFAULT_ACCENT_ID = "blue";

export function getAccent(id: string): AccentColor {
  return ACCENT_COLORS.find((a) => a.id === id) ?? ACCENT_COLORS[0];
}
