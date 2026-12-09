import type { NewOrderAdvance } from "../../orders/domain/order-advance.js";
import type { OrderAdvancePayment } from "../../orders/domain/order-advance-draft.js";

export interface AdvanceReportReview {
  orderId: string;
  reportId: string;
  staffId: string;
}

export type AdvanceReportDecision =
  | { action: "record"; advance: NewOrderAdvance }
  | { action: "link"; advanceId: string }
  | { action: "reject"; rejectionReason: string };

export type AdvanceReportResolution =
  | { status: "confirmed"; advanceId: string }
  | { status: "rejected" }
  | { status: "not-found" | "already-resolved" | "advance-unavailable" };

export interface AdvanceReportResolutionRepository {
  resolve(
    review: AdvanceReportReview,
    decide: (original: OrderAdvancePayment) => AdvanceReportDecision,
  ): Promise<AdvanceReportResolution>;
}
