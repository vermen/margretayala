import type { GarmentType, MeasurementProfile, Measurements, QuoteRequestDraft } from "./quote-request.js";

export class QuoteRequestValidationError extends Error {}

export function parseQuoteRequestDraft(input: unknown): QuoteRequestDraft {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new QuoteRequestValidationError("Revisa los datos de la solicitud.");
  }
  const values = input as Record<string, unknown>;
  const whatsapp = readWhatsApp(values.whatsapp);
  const description = typeof values.description === "string" ? values.description.trim() : "";
  if (!description || description.length > 800) {
    throw new QuoteRequestValidationError("Describe la prenda en un máximo de 800 caracteres.");
  }
  const { measurementPreference } = values;
  if (measurementPreference !== "share" && measurementPreference !== "help") {
    throw new QuoteRequestValidationError("Elige si quieres compartir medidas o pedir ayuda.");
  }
  const measurementProfile = readMeasurementProfile(values.measurementProfile);
  const garmentType = readGarmentType(values.garmentType);
  const measurements: Measurements = measurementPreference === "share"
    ? readMeasurements(values, measurementProfile, garmentType)
    : emptyMeasurements();

  return { whatsapp, description, measurementPreference, measurementProfile, garmentType, ...measurements };
}

function readMeasurementProfile(value: unknown): MeasurementProfile {
  if (value == null || value === "unspecified") return null;
  if (value === "female" || value === "male") return value;
  throw new QuoteRequestValidationError("Elige el sexo de la persona que usará la prenda o selecciona «Prefiero no indicar».");
}

function readGarmentType(value: unknown): GarmentType {
  if (value == null || value === "") return null;
  if (value === "upper" || value === "lower" || value === "dress" || value === "other") return value;
  throw new QuoteRequestValidationError("Elige el tipo de prenda.");
}

export function readWhatsApp(value: unknown): string {
  const compact = typeof value === "string" ? value.trim().replace(/[ ().-]/g, "") : "";
  if (/^3\d{9}$/.test(compact)) return `+57${compact}`;
  if (/^\+[1-9]\d{7,14}$/.test(compact)) return compact;
  throw new QuoteRequestValidationError("Indica un WhatsApp válido. Para números de fuera de Colombia, incluye el prefijo del país.");
}

export function emptyMeasurements(): Measurements {
  return { bustCm: null, waistCm: null, hipCm: null };
}

export function readMeasurements(
  values: Record<string, unknown>, profile: MeasurementProfile = null, garmentType: GarmentType = null,
): Measurements {
  const upperBodyLabel = profile === "male" ? "Contorno de pecho"
    : profile === "female" ? "Contorno de busto" : "Contorno de pecho o busto";
  return {
    bustCm: garmentType === "lower" ? null : readMeasurement(values.bustCm, upperBodyLabel),
    waistCm: readMeasurement(values.waistCm, "Cintura"),
    hipCm: garmentType === "upper" ? null : readMeasurement(values.hipCm, "Cadera"),
  };
}

function readMeasurement(value: unknown, label: string): number | null {
  if (value == null) return null;
  const text = typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";
  if (typeof value === "string" && text === "") return null;
  if (/^\d{1,3}(?:[.,]\d{1,2})?$/.test(text)) {
    const amount = Number(text.replace(",", "."));
    if (amount > 0) return amount;
  }
  throw new QuoteRequestValidationError(`${label}: usa un valor en cm mayor que cero, con hasta dos decimales.`);
}
