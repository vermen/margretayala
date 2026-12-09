import { readMeasurements, readWhatsApp, QuoteRequestValidationError } from "../../quote-requests/domain/quote-request-draft.js";
import type { Measurements } from "../../quote-requests/domain/quote-request.js";

export interface CustomerContact {
  name: string;
  whatsapp: string;
}

export interface Customer extends CustomerContact, Measurements {
  id: string;
  version: number;
}

export interface CustomerSelection extends CustomerContact {
  choice: string;
}

export class CustomerConflictError extends Error {}

export function readRecord(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new QuoteRequestValidationError("Revisa los datos del formulario.");
  }
  return input as Record<string, unknown>;
}

export function parseCustomerContact(name: unknown, whatsapp: unknown): CustomerContact {
  const cleanName = typeof name === "string" ? name.trim() : "";
  if (!cleanName || cleanName.length > 200) {
    throw new QuoteRequestValidationError("Indica el nombre de la clienta (máximo 200 caracteres).");
  }
  return { name: cleanName, whatsapp: readWhatsApp(whatsapp) };
}

export function readId(value: unknown): string {
  if (typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) return value;
  throw new QuoteRequestValidationError("La selección no es válida.");
}

export function parseCustomerSelection(choice: unknown, name: unknown, whatsapp: unknown): CustomerSelection {
  return { choice: choice === "new" ? choice : readId(choice), ...parseCustomerContact(name, whatsapp) };
}

export function parseCustomerUpdate(input: unknown) {
  const values = readRecord(input);
  const version = values.version;
  if (typeof version !== "number" || !Number.isSafeInteger(version) || version < 1) {
    throw new QuoteRequestValidationError("No se pudo identificar la versión de la ficha.");
  }
  return { ...parseCustomerContact(values.name, values.whatsapp), ...readMeasurements(values), version };
}
