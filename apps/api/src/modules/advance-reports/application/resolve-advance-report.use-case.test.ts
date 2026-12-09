import { describe, expect, it, vi } from "vitest";
import type { OrderAdvancePayment } from "../../orders/domain/order-advance-draft.js";
import type {
  AdvanceReportDecision, AdvanceReportResolutionRepository, AdvanceReportReview,
} from "../domain/advance-report-resolution.js";
import { ResolveAdvanceReportUseCase } from "./resolve-advance-report.use-case.js";

const review = { orderId: "order", reportId: "report", staffId: "staff" };
const reportedPayment: OrderAdvancePayment = { amountCop: 100_000, method: "digital_wallet", paidDate: "2026-12-09" };

function setup() {
  const decide = vi.fn();
  const reports: AdvanceReportResolutionRepository = {
    async resolve(_review: AdvanceReportReview, makeDecision: (original: OrderAdvancePayment) => AdvanceReportDecision) {
      const decision = makeDecision(reportedPayment);
      decide(decision);
      if (decision.action === "reject") return { status: "rejected" };
      return { status: "confirmed", advanceId: decision.action === "link" ? decision.advanceId : decision.advance.id };
    },
  };
  return { resolve: new ResolveAdvanceReportUseCase(reports, () => new Date("2026-12-10T02:00:00Z")), decide };
}

describe("resolución de reportes de abono", () => {
  it("registra con los datos originales si no hay correcciones", async () => {
    const { resolve, decide } = setup();
    const result = await resolve.execute(review, { action: "record", corrections: {} });
    expect(result).toEqual({ status: "confirmed", advanceId: expect.any(String) });
    expect(decide).toHaveBeenCalledWith({
      action: "record",
      advance: { id: expect.any(String), orderId: review.orderId, ...reportedPayment },
    });
  });

  it("mezcla correcciones parciales sin alterar el reporte", async () => {
    const { resolve, decide } = setup();
    await resolve.execute(review, { action: "record", corrections: { amountCop: 85_000, method: "cash" } });
    expect(decide).toHaveBeenCalledWith({
      action: "record",
      advance: { id: expect.any(String), orderId: review.orderId, paidDate: reportedPayment.paidDate, amountCop: 85_000, method: "cash" },
    });
    expect(reportedPayment).toEqual({ amountCop: 100_000, method: "digital_wallet", paidDate: "2026-12-09" });
  });

  it("valida las correcciones con las mismas reglas que un anticipo manual", async () => {
    const { resolve, decide } = setup();
    await expect(resolve.execute(review, { action: "record", corrections: { amountCop: 1.5 } })).rejects.toThrow("entero positivo");
    await expect(resolve.execute(review, { action: "record", corrections: { paidDate: "2026-12-10" } })).rejects.toThrow("hoy en Colombia");
    expect(decide).not.toHaveBeenCalled();
  });

  it("pide un anticipo para vincular y envía solo su identificador", async () => {
    const { resolve, decide } = setup();
    await expect(resolve.execute(review, { action: "link", advanceId: "" })).rejects.toThrow("anticipo válido");
    await expect(resolve.execute(review, { action: "link", advanceId: "advance" })).resolves.toEqual({
      status: "confirmed", advanceId: "advance",
    });
    expect(decide).toHaveBeenCalledExactlyOnceWith({ action: "link", advanceId: "advance" });
  });

  it("exige un motivo de rechazo y guarda el texto sin espacios exteriores", async () => {
    const { resolve, decide } = setup();
    await expect(resolve.execute(review, { action: "reject", rejectionReason: " \n " })).rejects.toThrow("motivo");
    await expect(resolve.execute(review, { action: "reject", rejectionReason: "a".repeat(501) })).rejects.toThrow("500 caracteres");
    await expect(resolve.execute(review, { action: "reject", rejectionReason: "  Pago no confirmado  " })).resolves.toEqual({
      status: "rejected",
    });
    expect(decide).toHaveBeenCalledExactlyOnceWith({ action: "reject", rejectionReason: "Pago no confirmado" });
  });
});
