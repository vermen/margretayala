export abstract class SessionTokenService {
  abstract generate(): string;

  abstract hash(token: string): string;
}
