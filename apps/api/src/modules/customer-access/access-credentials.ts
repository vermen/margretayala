import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 320 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email)
    ? email
    : null;
}

export function isAccessToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value);
}

export function isAccessCode(value: unknown): value is string {
  return typeof value === "string" && /^\d{6}$/.test(value);
}

export function isCustomerPassword(value: unknown): value is string {
  return typeof value === "string" && value.length >= 12 && value.length <= 128;
}

export function createToken(): string {
  return randomBytes(32).toString("base64url");
}

export function createCode(): string {
  return randomInt(1_000_000).toString().padStart(6, "0");
}

export function digest(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function digestCode(secret: string, challenge: string, code: string): string {
  return createHmac("sha256", secret).update(`${challenge}:${code}`).digest("hex");
}

export function matchesDigest(first: string, second: string): boolean {
  return timingSafeEqual(Buffer.from(first, "hex"), Buffer.from(second, "hex"));
}
