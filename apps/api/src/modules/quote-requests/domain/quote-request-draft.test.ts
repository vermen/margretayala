import { describe, expect, it } from "vitest";
import { parseQuoteRequestDraft, QuoteRequestValidationError } from "./quote-request-draft.js";

const draft = { whatsapp: "300 000 0000", description: " Vestido de prueba ", measurementPreference: "share" };

describe("quote request draft", () => {
  it("accepts a request without any measurements", () => {
    expect(parseQuoteRequestDraft(draft)).toEqual({
      whatsapp: "+573000000000",
      description: "Vestido de prueba",
      measurementPreference: "share",
      measurementProfile: null,
      garmentType: null,
      bustCm: null,
      waistCm: null,
      hipCm: null,
    });
  });

  it.each(["female", "male"] as const)("keeps the %s measurement profile", (measurementProfile) => {
    expect(parseQuoteRequestDraft({ ...draft, measurementProfile, bustCm: "98" }))
      .toMatchObject({ measurementProfile, bustCm: 98 });
  });

  it("allows not disclosing the measurement profile", () => {
    expect(parseQuoteRequestDraft({ ...draft, measurementProfile: "unspecified" }).measurementProfile).toBeNull();
  });

  it("asks only for waist and hip on a lower-body garment", () => {
    expect(parseQuoteRequestDraft({
      ...draft, garmentType: "lower", bustCm: "90", waistCm: "70", hipCm: "95",
    })).toMatchObject({ garmentType: "lower", bustCm: null, waistCm: 70, hipCm: 95 });
  });

  it("ignores hip on an upper-body garment", () => {
    expect(parseQuoteRequestDraft({ ...draft, garmentType: "upper", bustCm: "90", hipCm: "95" }))
      .toMatchObject({ garmentType: "upper", bustCm: 90, hipCm: null });
  });

  it("uses the chest label for an invalid measurement on a male profile", () => {
    expect(() => parseQuoteRequestDraft({ ...draft, measurementProfile: "male", bustCm: "inválido" }))
      .toThrow(/Contorno de pecho:/);
  });

  it("accepts an international WhatsApp and individual decimal measurements", () => {
    expect(parseQuoteRequestDraft({
      ...draft,
      whatsapp: "+1 (202) 555-0102",
      bustCm: "92,5",
      waistCm: "",
      hipCm: 102.05,
    })).toMatchObject({ whatsapp: "+12025550102", bustCm: 92.5, waistCm: null, hipCm: 102.05 });
  });

  it("does not retain measurements when help is requested", () => {
    expect(parseQuoteRequestDraft({
      ...draft,
      measurementPreference: "help",
      waistCm: 72,
    })).toMatchObject({ measurementPreference: "help", bustCm: null, waistCm: null, hipCm: null });
  });

  it.each([
    { whatsapp: "" },
    { whatsapp: "abc" },
    { description: "   " },
    { description: "a".repeat(801) },
    { measurementPreference: null },
    { measurementProfile: "unknown" },
    { garmentType: "unknown" },
    { bustCm: "92 cm" },
    { waistCm: -1 },
    { hipCm: "0" },
    { hipCm: "91.015" },
  ])("rejects invalid input %j", (invalid) => {
    expect(() => parseQuoteRequestDraft({ ...draft, ...invalid })).toThrow(QuoteRequestValidationError);
  });
});
