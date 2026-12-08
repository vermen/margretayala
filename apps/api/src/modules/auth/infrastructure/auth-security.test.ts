import { describe, expect, it } from "vitest";
import { CryptoSessionTokenService } from "./crypto-session-token-service.js";
import { ScryptPasswordHasher } from "./scrypt-password-hasher.js";

const PASSWORD = "clave-ficticia-2026";

describe("ScryptPasswordHasher", () => {
  const hasher = new ScryptPasswordHasher();

  it("verifica una contraseña correcta sin guardar el texto plano", async () => {
    const hash = await hasher.hash(PASSWORD);

    expect(hash).not.toContain(PASSWORD);
    await expect(hasher.verify(PASSWORD, hash)).resolves.toBe(true);
  });

  it("rechaza una contraseña incorrecta", async () => {
    const hash = await hasher.hash(PASSWORD);

    await expect(hasher.verify("otra-clave", hash)).resolves.toBe(false);
  });

  it("genera un hash distinto para la misma contraseña", async () => {
    const first = await hasher.hash(PASSWORD);
    const second = await hasher.hash(PASSWORD);

    expect(first).not.toBe(second);
  });

  it("rechaza un hash con formato inválido", async () => {
    await expect(hasher.verify(PASSWORD, "texto-plano")).resolves.toBe(false);
  });
});

describe("CryptoSessionTokenService", () => {
  const service = new CryptoSessionTokenService();

  it("genera tokens distintos y hashes deterministas", () => {
    const first = service.generate();
    const second = service.generate();

    expect(first).not.toBe(second);
    expect(service.hash(first)).toBe(service.hash(first));
    expect(service.hash(first)).toMatch(/^[0-9a-f]{64}$/);
    expect(service.hash(first)).not.toBe(service.hash(second));
  });
});
