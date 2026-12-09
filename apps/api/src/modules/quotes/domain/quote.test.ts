import { describe, expect, it } from "vitest";
import { CustomerConflictError, type Customer } from "../../customers/domain/customer.js";
import { parseQuoteDraft, takeMeasurementSnapshot } from "./quote.js";

const today = new Date("2026-12-10T02:00:00Z");
const input = {
  customerChoice: "new",
  customerName: "Prueba",
  whatsapp: "3000000000",
  description: "Vestido",
  priceCop: 500000,
  validUntil: "2026-12-09",
  measurementSource: "none",
};
const profile: Customer = {
  id: "b4f3b64d-f396-4de1-8b96-c6e5417f0080",
  name: "Prueba", whatsapp: "+573000000000", version: 1, bustCm: 92.5, waistCm: null, hipCm: null,
};

describe("quote draft", () => {
  it("accepts an optional order and the current date in Bogotá", () => {
    expect(parseQuoteDraft(input, today)).toMatchObject({
      priceCop: 500000, validUntil: "2026-12-09", orderId: null, requestId: null,
    });
  });

  it.each([0, -1, 3.5, "500000", 1_000_000_000_000])("rejects invalid prices: %s", (priceCop) => {
    expect(() => parseQuoteDraft({ ...input, priceCop }, today)).toThrow("pesos colombianos enteros");
  });

  it.each(["2026-12-08", "2026-13-01", "2026-02-30"])("rejects invalid validity dates: %s", (validUntil) => {
    expect(() => parseQuoteDraft({ ...input, validUntil }, today)).toThrow("vigencia");
  });

  it("takes a copy of verified measurements, ignoring manual values in this mode", () => {
    const draft = parseQuoteDraft({ ...input, measurementSource: "verified", bustCm: 100 }, today);
    const mutableProfile = { ...profile };
    const snapshot = takeMeasurementSnapshot(draft, mutableProfile);
    mutableProfile.bustCm = 95;
    expect(snapshot).toEqual({ measurementSource: "verified", bustCm: 92.5, waistCm: null, hipCm: null });
  });

  it("does not reuse measurements if the selected profile has none", () => {
    const draft = parseQuoteDraft({ ...input, measurementSource: "verified" }, today);
    expect(() => takeMeasurementSnapshot(draft, { ...profile, bustCm: null })).toThrow(CustomerConflictError);
  });

  it("treats manual measurements as optional and separate from verified measurements", () => {
    const withoutMeasures = parseQuoteDraft({ ...input, measurementSource: "entered" }, today);
    const withMeasures = parseQuoteDraft({ ...input, measurementSource: "entered", hipCm: "101,5" }, today);
    expect(takeMeasurementSnapshot(withoutMeasures, profile)).toMatchObject({ measurementSource: "none" });
    expect(takeMeasurementSnapshot(withMeasures, profile)).toMatchObject({ measurementSource: "entered", hipCm: 101.5, bustCm: null });
  });
});
