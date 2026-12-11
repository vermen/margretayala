export interface QuoteRequestSummary {
  id: string;
  description: string;
  measurementPreference: "share" | "help";
  createdAt: string;
}

export interface QuoteRequest extends QuoteRequestSummary {
  whatsapp: string;
  measurementProfile?: MeasurementProfile | null;
  garmentType?: GarmentType | null;
  bustCm: number | null;
  waistCm: number | null;
  hipCm: number | null;
}

export type MeasurementProfile = "female" | "male";

export type GarmentType = "upper" | "lower" | "dress" | "other";

export type MeasurementField = "bustCm" | "waistCm" | "hipCm";

export const measurementProfileLabels = {
  female: "Mujer",
  male: "Hombre",
  unspecified: "Prefiero no indicar",
};

export const garmentTypeLabels: Record<GarmentType, string> = {
  upper: "Blusa, camisa o chaqueta",
  lower: "Pantalón, falda o short",
  dress: "Vestido o enterizo",
  other: "Otra prenda",
};

export function getMeasurementFields(profile?: string | null, garmentType?: GarmentType | null) {
  const upperBodyLabel = profile === "male" ? "Contorno de pecho"
    : profile === "female" ? "Contorno de busto" : "Contorno de pecho o busto";
  const fields: { name: MeasurementField; label: string }[] = [];
  if (garmentType !== "lower") fields.push({ name: "bustCm", label: upperBodyLabel });
  fields.push({ name: "waistCm", label: "Cintura" });
  if (garmentType !== "upper") fields.push({ name: "hipCm", label: "Cadera" });
  return fields;
}

export const preferenceLabels = {
  share: "Prefiere compartir medidas",
  help: "Pide ayuda con las medidas",
} as const;
