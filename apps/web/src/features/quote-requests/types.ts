export interface QuoteRequestSummary {
  id: string;
  description: string;
  measurementPreference: "share" | "help";
  createdAt: string;
}

export interface QuoteRequest extends QuoteRequestSummary {
  whatsapp: string;
  bustCm: number | null;
  waistCm: number | null;
  hipCm: number | null;
}

export const measurementFields = [
  { name: "bustCm", label: "Busto" },
  { name: "waistCm", label: "Cintura" },
  { name: "hipCm", label: "Cadera" },
] as const;

export const preferenceLabels = {
  share: "Prefiere compartir medidas",
  help: "Pide ayuda con las medidas",
} as const;
