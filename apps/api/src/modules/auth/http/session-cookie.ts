import type { CookieOptions, Request, Response } from "express";
import type { SessionSettings } from "../application/session-settings.js";

export function readSessionToken(request: Request, cookieName: string): string | null {
  const header = request.headers.cookie;
  if (!header) {
    return null;
  }

  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) {
      continue;
    }

    const name = part.slice(0, separator).trim();
    if (name === cookieName) {
      return decodeURIComponent(part.slice(separator + 1).trim());
    }
  }

  return null;
}

export function setSessionCookie(
  response: Response,
  settings: SessionSettings,
  token: string,
  expiresAt: Date,
): void {
  response.cookie(settings.cookieName, token, cookieOptions(settings, expiresAt));
}

export function clearSessionCookie(response: Response, settings: SessionSettings): void {
  response.clearCookie(settings.cookieName, cookieOptions(settings));
}

function cookieOptions(settings: SessionSettings, expires?: Date): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: settings.secureCookies,
    path: "/",
    ...(expires ? { expires } : {}),
  };
}
