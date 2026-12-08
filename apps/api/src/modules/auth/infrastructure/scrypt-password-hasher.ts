import { Injectable } from "@nestjs/common";
import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { PasswordHasher } from "../domain/password-hasher.js";

const HASH_PREFIX = "scrypt";
const HASH_PARTS = 6;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const COST = 16_384;
const BLOCK_SIZE = 8;
const PARALLELIZATION = 1;

@Injectable()
export class ScryptPasswordHasher extends PasswordHasher {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(SALT_LENGTH);
    const derived = await deriveKey(password, salt, KEY_LENGTH, {
      N: COST,
      r: BLOCK_SIZE,
      p: PARALLELIZATION,
    });

    return [
      HASH_PREFIX,
      COST,
      BLOCK_SIZE,
      PARALLELIZATION,
      salt.toString("base64"),
      derived.toString("base64"),
    ].join("$");
  }

  async verify(password: string, storedHash: string): Promise<boolean> {
    const parts = storedHash.split("$");
    if (parts.length !== HASH_PARTS || parts[0] !== HASH_PREFIX) {
      return false;
    }

    try {
      const [, cost, blockSize, parallelization, salt, digest] = parts;
      const expected = Buffer.from(digest, "base64");
      if (expected.length === 0) {
        return false;
      }

      const derived = await deriveKey(password, Buffer.from(salt, "base64"), expected.length, {
        N: Number(cost),
        r: Number(blockSize),
        p: Number(parallelization),
      });

      return timingSafeEqual(expected, derived);
    } catch {
      return false;
    }
  }
}

function deriveKey(
  password: string,
  salt: Buffer,
  keyLength: number,
  options: ScryptOptions,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (error, derivedKey) =>
      error ? reject(error) : resolve(derivedKey),
    );
  });
}
