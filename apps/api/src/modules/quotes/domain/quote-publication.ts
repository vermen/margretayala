import { QuoteRequestValidationError } from "../../quote-requests/domain/quote-request-draft.js";

export interface QuoteTerms {
  description: string;
  priceCop: number;
  validUntil: string;
}

export interface QuotePublication extends QuoteTerms {
  id: string;
  quoteId: string;
  version: number;
  draftVersion: number;
  whatsapp: string;
  reportedSentAt: Date | null;
}

export function readRevision(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1 || value > 9_999_999_999) {
    throw new QuoteRequestValidationError("La versión de la cotización no es válida.");
  }
  return value;
}
