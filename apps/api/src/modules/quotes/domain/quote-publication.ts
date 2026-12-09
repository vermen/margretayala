import { calendarDateInBogota } from "../../orders/domain/calendar-date.js";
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

export interface PublishedQuoteState {
  version: number;
  latestVersion: number;
  validUntil: string;
  accepted: boolean;
}

export function getPublicationStatus(publication: PublishedQuoteState, now: Date) {
  if (publication.version !== publication.latestVersion) return "replaced";
  if (publication.accepted) return "accepted";
  if (publication.validUntil < calendarDateInBogota(now)) return "expired";
  return "available";
}

export function readRevision(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1 || value > 9_999_999_999) {
    throw new QuoteRequestValidationError("La versión de la cotización no es válida.");
  }
  return value;
}
