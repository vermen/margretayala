import { cookies } from "next/headers";
import { callApi } from "@/lib/api";
import type { StaffAccount } from "./types";

export const SESSION_COOKIE = "margret_session";

interface SessionPayload {
  account: StaffAccount;
  expiresAt: string;
}

export type SignInOutcome =
  | { ok: true }
  | { ok: false; reason: "invalid_credentials" | "unavailable" };

/**
 * Inicia sesión contra la API y guarda el token en una cookie HTTP-only del propio frontend.
 * El navegador nunca recibe el token en el cuerpo de la respuesta.
 */
export async function signIn(email: string, password: string): Promise<SignInOutcome> {
  let response: Response;

  try {
    response = await callApi("/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return { ok: false, reason: "unavailable" };
  }

  if (response.status === 400 || response.status === 401) {
    return { ok: false, reason: "invalid_credentials" };
  }
  if (!response.ok) {
    return { ok: false, reason: "unavailable" };
  }

  const payload = (await response.json()) as SessionPayload;
  const token = readSessionToken(response);
  if (!token) {
    return { ok: false, reason: "unavailable" };
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(payload.expiresAt),
  });

  return { ok: true };
}

/** Valida la sesión contra la API. Falla cerrado: cualquier error devuelve null. */
export async function getSessionAccount(): Promise<StaffAccount | null> {
  const headers = await getSessionHeaders();
  if (!headers) {
    return null;
  }

  try {
    const response = await callApi("/auth/session", {
      headers,
      cache: "no-store",
    });
    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as { account?: StaffAccount };
    return payload.account ?? null;
  } catch {
    return null;
  }
}

export async function getSessionHeaders(): Promise<{ Cookie: string } | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? { Cookie: sessionCookieHeader(token) } : null;
}

/** Borra la cookie local y, si se puede, revoca la sesión en Oracle. */
export async function signOut(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  store.delete(SESSION_COOKIE);

  if (!token) {
    return;
  }

  try {
    await callApi("/auth/session", {
      method: "DELETE",
      headers: { Cookie: sessionCookieHeader(token) },
    });
  } catch {
    // La cookie ya no existe: la sesión remota caduca por su cuenta.
  }
}

function sessionCookieHeader(token: string): string {
  return `${SESSION_COOKIE}=${token}`;
}

function readSessionToken(response: Response): string | null {
  const header = response.headers.get("set-cookie");
  const pair = header?.split(";")[0];
  if (!pair) {
    return null;
  }

  const separator = pair.indexOf("=");
  const value = separator === -1 ? "" : pair.slice(separator + 1);
  return value.length > 0 ? value : null;
}
