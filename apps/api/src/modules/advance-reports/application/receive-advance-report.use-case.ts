import { randomUUID } from "node:crypto";
import { validateOrderAdvanceDraft, type OrderAdvanceDraft } from "../../orders/domain/order-advance-draft.js";
import { OrderValidationError } from "../../orders/domain/order-validation-error.js";
import {
  readSubmissionKey,
  type AdvanceEvidence,
  type AdvanceReportRepository,
  type AdvanceReportTarget,
} from "../domain/advance-report.js";

export interface AdvanceReportDraft extends OrderAdvanceDraft {
  submissionKey: unknown;
  file?: Buffer;
}

export class ReceiveAdvanceReportUseCase {
  constructor(
    private readonly reports: AdvanceReportRepository,
    private readonly normalizeEvidence: (file: Buffer) => Promise<AdvanceEvidence>,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(target: AdvanceReportTarget, draft: AdvanceReportDraft) {
    const payment = validateOrderAdvanceDraft(draft, this.now());
    const submissionKey = readSubmissionKey(draft.submissionKey);
    if (!draft.file?.length) throw new OrderValidationError("Adjunta una foto o un PDF del comprobante.");

    const evidence = await this.normalizeEvidence(draft.file);
    return this.reports.receive(target, { ...payment, id: randomUUID(), submissionKey, evidence });
  }
}
