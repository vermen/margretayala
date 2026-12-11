import type { MeasurementProfile } from "@/features/quote-requests/types";

export interface QuoteSummary {
  id: string;
  customerId: string;
  customerName: string;
  description: string;
  priceCop: number;
  validUntil: string;
  requestId: string | null;
  orderId: string | null;
  publishedVersion?: number | null;
  acceptedAt?: string | null;
}

export interface Quote extends QuoteSummary {
  measurementProfile?: MeasurementProfile | null;
  revision: number;
  whatsapp: string;
  measurementSource: "none" | "entered" | "verified";
  bustCm: number | null;
  waistCm: number | null;
  hipCm: number | null;
}

export interface QuotePublication {
  version: number;
  draftVersion: number;
  whatsapp: string;
  description: string;
  priceCop: number;
  validUntil: string;
  reportedSentAt: string | null;
  expired: boolean;
  token: string | null;
}

type PublishedQuoteTerms = { version: number; description: string; priceCop: number; validUntil: string };

export type PublicQuote =
  | ({ status: "available" } & PublishedQuoteTerms)
  | ({ status: "accepted"; advanceReportingOpen: boolean; accountActive: boolean } & PublishedQuoteTerms)
  | { status: "expired" | "replaced" };

export const quotePrice = new Intl.NumberFormat("es-CO");
export const quoteAcceptedMessage = "Aceptación registrada. El equipo se comunicará contigo para acordar la entrega.";
