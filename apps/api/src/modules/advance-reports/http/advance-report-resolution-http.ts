import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { OrderValidationError } from "../../orders/domain/order-validation-error.js";
import type { AdvanceReportResolutionDraft } from "../application/resolve-advance-report.use-case.js";
import type { AdvanceReportResolution } from "../domain/advance-report-resolution.js";

export function readResolutionDraft(body: unknown): AdvanceReportResolutionDraft {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new BadRequestException("Indica cómo resolver el reporte.");
  }
  const values = body as Record<string, unknown>;
  switch (values.action) {
    case "record":
      return {
        action: "record",
        corrections: {
          ...(Object.hasOwn(values, "amountCop") ? { amountCop: values.amountCop } : {}),
          ...(Object.hasOwn(values, "paidDate") ? { paidDate: values.paidDate } : {}),
          ...(Object.hasOwn(values, "method") ? { method: values.method } : {}),
        },
      };
    case "link":
      return { action: "link", advanceId: values.advanceId };
    case "reject":
      return { action: "reject", rejectionReason: values.rejectionReason };
    default:
      throw new BadRequestException("La acción para resolver el reporte no es válida.");
  }
}

export function resolutionResponse(result: AdvanceReportResolution) {
  switch (result.status) {
    case "not-found":
      throw new NotFoundException("Reporte no encontrado en este pedido.");
    case "already-resolved":
      throw new ConflictException("Este reporte ya fue resuelto. Recarga el pedido para ver el resultado.");
    case "advance-unavailable":
      throw new ConflictException("Selecciona un anticipo activo del mismo pedido.");
    default:
      return result;
  }
}

export function rethrowResolutionError(error: unknown): never {
  if (error instanceof OrderValidationError) throw new BadRequestException(error.message);
  throw error;
}
