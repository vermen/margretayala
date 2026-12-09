import type {
  OrderAdvanceRepository,
  VoidOrderAdvance,
  VoidOrderAdvanceResult,
} from "../domain/order-advance.js";
import { OrderValidationError } from "../domain/order-validation-error.js";

const MAX_VOID_REASON_BYTES = 500;

export class VoidOrderAdvanceUseCase {
  constructor(private readonly advances: OrderAdvanceRepository) {}

  async execute(
    command: Omit<VoidOrderAdvance, "voidReason"> & { voidReason: unknown },
  ): Promise<VoidOrderAdvanceResult> {
    const voidReason = typeof command.voidReason === "string" ? command.voidReason.trim() : "";
    if (!voidReason) {
      throw new OrderValidationError("Indica el motivo de la anulación.");
    }
    if (Buffer.byteLength(voidReason, "utf8") > MAX_VOID_REASON_BYTES) {
      throw new OrderValidationError("El motivo de la anulación es demasiado largo. Usa hasta 500 bytes de texto.");
    }

    return this.advances.voidAdvance({ ...command, voidReason });
  }
}
