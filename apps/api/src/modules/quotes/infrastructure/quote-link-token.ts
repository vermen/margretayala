import { createHmac, timingSafeEqual } from "node:crypto";

const tokenPattern = /^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.([A-Za-z0-9_-]{43})$/;

export class QuoteLinkToken {
  constructor(private readonly secret = process.env.QUOTE_LINK_SECRET) {}

  get configured(): boolean {
    return (this.secret?.length ?? 0) >= 32;
  }

  create(publicationId: string): string {
    return `${publicationId}.${this.sign(publicationId).toString("base64url")}`;
  }

  verify(token: string): string | null {
    if (!this.configured || token.length !== 80) return null;
    const match = tokenPattern.exec(token);
    if (!match) return null;
    const [, id, signature] = match;
    const expected = this.sign(id);
    const supplied = Buffer.from(signature, "base64url");
    if (supplied.toString("base64url") !== signature) return null;
    return supplied.length === expected.length && timingSafeEqual(supplied, expected) ? id : null;
  }

  private sign(id: string): Buffer {
    if (!this.secret || !this.configured) throw new Error("Falta configurar QUOTE_LINK_SECRET.");
    return createHmac("sha256", this.secret).update(`quote-publication:${id}`).digest();
  }
}
