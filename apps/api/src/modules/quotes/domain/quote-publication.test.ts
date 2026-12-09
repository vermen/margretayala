import { describe, expect, it } from "vitest";
import { getPublicationStatus } from "./quote-publication.js";

const publication = { version: 2, latestVersion: 2, validUntil: "2026-12-09", accepted: false };

describe("publication status", () => {
  it("accepts through the end of the validity date in Colombia", () => {
    expect(getPublicationStatus(publication, new Date("2026-12-10T04:59:59Z"))).toBe("available");
    expect(getPublicationStatus(publication, new Date("2026-12-10T05:00:00Z"))).toBe("expired");
  });

  it("rejects an older publication before checking its expiry", () => {
    expect(getPublicationStatus({ ...publication, version: 1 }, new Date("2026-12-10T05:00:00Z"))).toBe("replaced");
  });

  it("keeps the receipt available if the acceptance was already registered", () => {
    expect(getPublicationStatus({ ...publication, accepted: true }, new Date("2026-12-10T05:00:00Z"))).toBe("accepted");
  });
});
