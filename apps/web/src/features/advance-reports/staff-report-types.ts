import type { OrderAdvance } from "@/features/orders/advance-types";

export interface StaffAdvanceReport extends Pick<OrderAdvance, "id" | "amountCop" | "paidDate" | "method" | "createdAt"> {
  source: "client_link" | "staff";
  createdByStaffId: string | null;
  status: "pending" | "confirmed" | "rejected";
  reviewedByStaffId: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  advanceId: string | null;
  mediaType: "image/jpeg" | "image/png" | "application/pdf";
  sizeBytes: number;
}

export interface StaffAdvanceReports {
  advanceReportingOpen: boolean;
  reports: StaffAdvanceReport[];
}

export type ReportResolution =
  | { action: "record"; amountCop: number; paidDate: string; method: string }
  | { action: "link"; advanceId: string }
  | { action: "reject"; rejectionReason: string };

export interface StaffReportFeedback {
  message: string;
  error: boolean;
  sessionExpired?: boolean;
}
