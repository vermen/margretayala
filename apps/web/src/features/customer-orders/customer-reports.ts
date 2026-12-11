import type { OrderAdvance } from "@/features/orders/advance-types";

/** Comprobante visible para la clienta: sin auditoría ni datos del equipo. */
export type CustomerAdvanceReport = Pick<OrderAdvance, "id" | "amountCop" | "paidDate" | "method" | "createdAt"> & {
  status: "pending" | "confirmed" | "rejected";
  rejectionReason: string | null;
  mediaType: "image/jpeg" | "image/png" | "application/pdf";
};

export type CustomerAdvanceReports = {
  advanceReportingOpen: boolean;
  reports: CustomerAdvanceReport[];
};

export type CustomerProfile = {
  name: string;
  whatsapp: string;
  version: number;
};
