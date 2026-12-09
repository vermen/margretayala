import { describe, expect, it } from "vitest";
import { QuoteLinkToken } from "./quote-link-token.js";

const secret = "unit-test-only-quote-link-secret-2026";
const publicationId = "b4f3b64d-f396-4de1-8b96-c6e5417f0080";

describe("private quote links", () => {
  it("recreates the same link for a publication without persisting the token", () => {
    const token = new QuoteLinkToken(secret).create(publicationId);
    expect(new QuoteLinkToken(secret).create(publicationId)).toBe(token);
    expect(new QuoteLinkToken(secret).verify(token)).toBe(publicationId);
  });

  it("rejects a raw ID, a tampered signature, and a token from a different signing key", () => {
    const service = new QuoteLinkToken(secret);
    const token = service.create(publicationId);
    expect(service.verify(publicationId)).toBeNull();
    expect(service.verify(`${token.slice(0, -1)}${token.endsWith("A") ? "E" : "A"}`)).toBeNull();
    expect(new QuoteLinkToken(`other-${secret}`).verify(token)).toBeNull();
  });

  it("does not create or accept links without a configured key", () => {
    const service = new QuoteLinkToken("");
    expect(service.configured).toBe(false);
    expect(service.verify(new QuoteLinkToken(secret).create(publicationId))).toBeNull();
    expect(() => service.create(publicationId)).toThrow("QUOTE_LINK_SECRET");
  });
});
