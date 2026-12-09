import type { Measurements, QuoteRequestDraft } from "./quote-request.js";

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
  const measurements: Measurements = measurementPreference === "share"
    ? readMeasurements(values)
    : emptyMeasurements();

  return { whatsapp, description, measurementPreference, ...measurements };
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

export function readMeasurements(values: Record<string, unknown>): Measurements {
  return {
    bustCm: readMeasurement(values.bustCm, "Busto"),
    waistCm: readMeasurement(values.waistCm, "Cintura"),
    hipCm: readMeasurement(values.hipCm, "Cadera"),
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
