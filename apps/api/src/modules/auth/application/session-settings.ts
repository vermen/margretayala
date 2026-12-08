export class SessionSettings {
  constructor(
    readonly cookieName: string,
    readonly ttlMs: number,
    readonly secureCookies: boolean,
  ) {}
}
