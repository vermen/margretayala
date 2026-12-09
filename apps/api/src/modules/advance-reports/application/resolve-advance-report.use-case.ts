import { randomUUID } from "node:crypto";
import { validateOrderAdvanceDraft, type OrderAdvanceDraft } from "../../orders/domain/order-advance-draft.js";
import { OrderValidationError } from "../../orders/domain/order-validation-error.js";
import type {
  AdvanceReportResolutionRepository,
  AdvanceReportReview,
} from "../domain/advance-report-resolution.js";

export type AdvanceReportResolutionDraft =
  | { action: "record"; corrections: Partial<OrderAdvanceDraft> }
  | { action: "link"; advanceId: unknown }
  | { action: "reject"; rejectionReason: unknown };

const MAX_REJECTION_REASON_CHARACTERS = 500;

export class ResolveAdvanceReportUseCase {
  constructor(
    private readonly reports: AdvanceReportResolutionRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(review: AdvanceReportReview, draft: AdvanceReportResolutionDraft) {
    switch (draft.action) {
      case "record":
        return this.reports.resolve(review, (original) => {
          const payment = validateOrderAdvanceDraft({ ...original, ...draft.corrections }, this.now());
          return { action: "record", advance: { id: randomUUID(), orderId: review.orderId, ...payment } };
        });
      case "link": {
        const { advanceId } = draft;
        if (typeof advanceId !== "string" || !advanceId.trim() || advanceId.length > 36) {
          throw new OrderValidationError("Selecciona un anticipo válido del pedido.");
        }
        return this.reports.resolve(review, () => ({ action: "link", advanceId }));
      }
      case "reject": {
        const reason = typeof draft.rejectionReason === "string" ? draft.rejectionReason.trim() : "";
        if (!reason) throw new OrderValidationError("Indica el motivo del rechazo.");
        if ([...reason].length > MAX_REJECTION_REASON_CHARACTERS) {
          throw new OrderValidationError(`El motivo del rechazo no puede superar ${MAX_REJECTION_REASON_CHARACTERS} caracteres.`);
        }
        return this.reports.resolve(review, () => ({ action: "reject", rejectionReason: reason }));
      }
    }
  }
}
