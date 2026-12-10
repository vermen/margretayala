export interface QuoteRequestSummary {
  id: string;
  description: string;
  measurementPreference: "share" | "help";
  createdAt: string;
}

export interface QuoteRequest extends QuoteRequestSummary {
  whatsapp: string;
  measurementProfile?: MeasurementProfile | null;
  bustCm: number | null;
  waistCm: number | null;
  hipCm: number | null;
}

export type MeasurementProfile = "female" | "male";

export const measurementProfileLabels = {
  female: "Mujer",
  male: "Hombre",
  unspecified: "Prefiero no indicar",
};

export function getMeasurementFields(profile?: string | null) {
  const upperBodyLabel = profile === "male" ? "Contorno de pecho"
    : profile === "female" ? "Contorno de busto" : "Contorno de pecho o busto";
  return [
    { name: "bustCm", label: upperBodyLabel },
    { name: "waistCm", label: "Cintura" },
    { name: "hipCm", label: "Cadera" },
  ] as const;
}

export const preferenceLabels = {
  share: "Prefiere compartir medidas",
  help: "Pide ayuda con las medidas",
} as const;
