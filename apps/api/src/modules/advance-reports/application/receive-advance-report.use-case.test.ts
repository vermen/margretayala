import { describe, expect, it, vi } from "vitest";
import type { AdvanceReportRepository, AdvanceReportTarget } from "../domain/advance-report.js";
import { ReceiveAdvanceReportUseCase } from "./receive-advance-report.use-case.js";

const target: AdvanceReportTarget = { source: "client_link", publicationId: "publication" };
const draft = {
  amountCop: 100_000,
  paidDate: "2026-12-09",
  method: "digital_wallet",
  submissionKey: "ABCDEF00-0000-4000-8000-000000000000",
  file: Buffer.from("evidence"),
};

function setup() {
  const reports: AdvanceReportRepository = {
    receive: vi.fn().mockResolvedValue("received"),
    publicAccess: vi.fn(),
    findEvidence: vi.fn(),
    list: vi.fn(),
    setReception: vi.fn(),
  };
  const evidence = { mediaType: "image/jpeg" as const, content: Buffer.from("normalized evidence") };
  const normalize = vi.fn().mockResolvedValue(evidence);
  const receive = new ReceiveAdvanceReportUseCase(reports, normalize, () => new Date("2026-12-10T02:00:00Z"));
  return { reports, evidence, normalize, receive };
}

describe("recepción de reportes de abono", () => {
  it("guarda el contenido validado y conserva la clave para reintentos", async () => {
    const { reports, evidence, normalize, receive } = setup();
    await expect(receive.execute(target, draft)).resolves.toBe("received");
    expect(normalize).toHaveBeenCalledWith(draft.file);
    expect(reports.receive).toHaveBeenCalledWith(target, {
      id: expect.any(String), amountCop: draft.amountCop, paidDate: draft.paidDate,
      method: draft.method, submissionKey: draft.submissionKey.toLowerCase(), evidence,
    });
  });

  it("rechaza fechas futuras según Bogotá antes de procesar la evidencia", async () => {
    const { reports, normalize, receive } = setup();
    await expect(receive.execute(target, { ...draft, paidDate: "2026-12-10" })).rejects.toThrow("hoy en Colombia");
    expect(normalize).not.toHaveBeenCalled();
    expect(reports.receive).not.toHaveBeenCalled();
  });

  it("rechaza un envío sin comprobante o sin una clave válida", async () => {
    const { reports, receive } = setup();
    await expect(receive.execute(target, { ...draft, file: undefined })).rejects.toThrow("Adjunta");
    await expect(receive.execute(target, { ...draft, submissionKey: "invalid" })).rejects.toThrow("clave de envío");
    expect(reports.receive).not.toHaveBeenCalled();
  });
});
