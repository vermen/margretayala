import { CustomerConflictError, type Customer, parseCustomerSelection, readId, readRecord } from "../../customers/domain/customer.js";
import { calendarDateInBogota, isCalendarDate } from "../../orders/domain/calendar-date.js";
import { emptyMeasurements, QuoteRequestValidationError, readMeasurements } from "../../quote-requests/domain/quote-request-draft.js";
import type { Measurements } from "../../quote-requests/domain/quote-request.js";

export function parseQuoteDraft(input: unknown, now = new Date()) {
  const values = readRecord(input);
  const customer = parseCustomerSelection(values.customerChoice, values.customerName, values.whatsapp);
  const terms = readQuoteTerms(values, now);
  const { measurementSource } = values;
  if (measurementSource !== "none" && measurementSource !== "entered" && measurementSource !== "verified") {
    throw new QuoteRequestValidationError("Elige cómo usar las medidas en esta cotización.");
  }
  return {
    customer, ...terms, measurementSource,
    requestId: values.requestId == null ? null : readId(values.requestId),
    orderId: values.orderId == null ? null : readId(values.orderId),
    measurements: measurementSource === "entered" ? readMeasurements(values) : emptyMeasurements(),
  };
}

export function readQuoteTerms(values: Record<string, unknown>, now = new Date()) {
  const description = typeof values.description === "string" ? values.description.trim() : "";
  if (!description || description.length > 800) {
    throw new QuoteRequestValidationError("Describe la prenda en un máximo de 800 caracteres.");
  }
  const { priceCop, validUntil } = values;
  if (typeof priceCop !== "number" || !Number.isSafeInteger(priceCop) || priceCop < 1 || priceCop > 999_999_999_999) {
    throw new QuoteRequestValidationError("Indica un precio positivo en pesos colombianos enteros (máximo 12 dígitos).");
  }
  if (!isCalendarDate(validUntil) || validUntil < calendarDateInBogota(now)) {
    throw new QuoteRequestValidationError("Elige una fecha de vigencia de hoy en adelante.");
  }
  return { description, priceCop, validUntil };
}

export type QuoteDraft = ReturnType<typeof parseQuoteDraft>;

export function takeMeasurementSnapshot(draft: QuoteDraft, customer: Customer) {
  if (draft.measurementSource !== "verified") {
    const source = hasMeasurements(draft.measurements) ? draft.measurementSource : "none";
    return { ...draft.measurements, measurementSource: source };
  }
  const { bustCm, waistCm, hipCm } = customer;
  const measurements = { bustCm, waistCm, hipCm };
  if (!hasMeasurements(measurements)) {
    throw new CustomerConflictError("La ficha seleccionada no tiene medidas verificadas.");
  }
  return { ...measurements, measurementSource: "verified" };
}

function hasMeasurements({ bustCm, waistCm, hipCm }: Measurements): boolean {
  return [bustCm, waistCm, hipCm].some((measurement) => measurement !== null);
}
