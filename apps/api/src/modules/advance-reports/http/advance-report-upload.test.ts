import { BadRequestException, ServiceUnavailableException } from "@nestjs/common";
import { describe, expect, it } from "vitest";
import { OrderValidationError } from "../../orders/domain/order-validation-error.js";
import { EvidenceProcessingUnavailableError } from "../infrastructure/process-evidence.js";
import { rethrowUploadError } from "./advance-report-upload.js";

describe("Errores de carga de comprobantes", () => {
  it("pide corregir el archivo si no cumple las reglas", () => {
    expect(() => rethrowUploadError(new OrderValidationError("Archivo inválido")))
      .toThrow(BadRequestException);
  });

  it("informa indisponibilidad temporal si falla el hilo de procesamiento", () => {
    expect(() => rethrowUploadError(new EvidenceProcessingUnavailableError()))
      .toThrow(ServiceUnavailableException);
  });
});
