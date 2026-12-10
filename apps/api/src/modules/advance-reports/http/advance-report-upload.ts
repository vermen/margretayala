import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  ServiceUnavailableException,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { OrderValidationError } from "../../orders/domain/order-validation-error.js";
import type { AdvanceReportDraft } from "../application/receive-advance-report.use-case.js";
import { MAX_UPLOAD_BYTES, type ReceiptAccess, type ReportReceipt } from "../domain/advance-report.js";
import {
  EvidenceProcessingBusyError,
  EvidenceProcessingUnavailableError,
} from "../infrastructure/process-evidence.js";

export const EvidenceUpload = UseInterceptors(FileInterceptor("file", {
  limits: { fileSize: MAX_UPLOAD_BYTES + 1, files: 1, fields: 4, fieldSize: 128, parts: 6 },
}));

export function readReportDraft(body: Record<string, unknown> | undefined, file?: { buffer: Buffer }): AdvanceReportDraft {
  const { amountCop, paidDate, method, submissionKey } = body ?? {};
  return {
    amountCop: typeof amountCop === "string" && /^[0-9]+$/.test(amountCop) ? Number(amountCop) : null,
    paidDate,
    method,
    submissionKey,
    file: file?.buffer,
  };
}

export function requirePublicReception(status: ReceiptAccess | ReportReceipt): void {
  if (status === "not-found") throw new NotFoundException("Este enlace no está habilitado para reportar abonos.");
  if (status === "closed") throw new ConflictException("La recepción de comprobantes está cerrada para este pedido.");
}

export function rethrowUploadError(error: unknown): never {
  if (error instanceof OrderValidationError) throw new BadRequestException(error.message);
  if (error instanceof EvidenceProcessingBusyError) {
    throw new ServiceUnavailableException("Estamos procesando otros archivos. Intenta enviar el comprobante de nuevo en unos segundos.");
  }
  if (error instanceof EvidenceProcessingUnavailableError) {
    throw new ServiceUnavailableException("El procesamiento de comprobantes no está disponible. Intenta de nuevo en unos segundos.");
  }
  throw error;
}
