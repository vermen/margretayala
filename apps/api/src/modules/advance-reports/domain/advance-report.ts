import type { OrderAdvancePayment } from "../../orders/domain/order-advance-draft.js";
import { OrderValidationError } from "../../orders/domain/order-validation-error.js";

export const MAX_EVIDENCE_BYTES = 4 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = 16 * 1024 * 1024;
export type EvidenceMediaType = "image/jpeg" | "image/png" | "application/pdf";

export interface AdvanceEvidence {
  mediaType: EvidenceMediaType;
  content: Buffer;
}

export type AdvanceReportSource = "client_link" | "staff";
export type AdvanceReportTarget =
  | { source: "client_link"; publicationId: string }
  | { source: "customer"; orderId: string; customerId: string }
  | { source: "staff"; orderId: string; staffId: string };

export interface NewAdvanceReport extends OrderAdvancePayment {
  id: string;
  submissionKey: string;
  evidence: AdvanceEvidence;
}

export interface AdvanceReportSummary extends OrderAdvancePayment {
  id: string;
  source: AdvanceReportSource;
  createdByStaffId: string | null;
  createdAt: Date;
  status: "pending" | "confirmed" | "rejected";
  reviewedByStaffId: string | null;
  reviewedAt: Date | null;
  rejectionReason: string | null;
  advanceId: string | null;
  mediaType: EvidenceMediaType;
  sizeBytes: number;
}

export type ReceiptAccess = "open" | "closed" | "not-found";
export type ReportReceipt = "received" | Exclude<ReceiptAccess, "open">;

export interface AdvanceReportRepository {
  publicAccess(publicationId: string): Promise<ReceiptAccess>;
  receive(target: AdvanceReportTarget, report: NewAdvanceReport): Promise<ReportReceipt>;
  list(orderId: string): Promise<{ advanceReportingOpen: boolean; reports: AdvanceReportSummary[] } | null>;
  findEvidence(orderId: string, reportId: string): Promise<AdvanceEvidence | null>;
  setReception(orderId: string, open: boolean): Promise<boolean>;
}

export function readSubmissionKey(value: unknown): string {
  if (typeof value !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw new OrderValidationError("La clave de envío no es válida. Vuelve a intentar el reporte.");
  }
  return value.toLowerCase();
}
