import { Injectable } from "@nestjs/common";
import { createHash, randomBytes } from "node:crypto";
import { SessionTokenService } from "../domain/session-token-service.js";

const TOKEN_BYTES = 32;

@Injectable()
export class CryptoSessionTokenService extends SessionTokenService {
  generate(): string {
    return randomBytes(TOKEN_BYTES).toString("base64url");
  }

  hash(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
