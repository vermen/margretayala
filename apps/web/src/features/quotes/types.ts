export interface QuoteSummary {
  id: string;
  customerId: string;
  customerName: string;
  description: string;
  priceCop: number;
  validUntil: string;
}

export interface Quote extends QuoteSummary {
  whatsapp: string;
  requestId: string | null;
  orderId: string | null;
  measurementSource: "none" | "entered" | "verified";
  bustCm: number | null;
  waistCm: number | null;
  hipCm: number | null;
}

export const quotePrice = new Intl.NumberFormat("es-CO");
