import { getSessionHeaders } from "@/features/auth/session";
import { callApi } from "./api";

export type StaffResult<T> =
  | { status: "ok"; data: T }
  | { status: "unauthorized" | "not-found" | "error"; message: string };

export async function callStaffApi<T>(path: string, init: RequestInit = {}): Promise<StaffResult<T>> {
  const headers = await getSessionHeaders();
  const unauthorized = { status: "unauthorized", message: "Inicia sesión para continuar." } as const;
  const unavailable = { status: "error", message: "No pudimos completar la operación. Inténtalo de nuevo." } as const;
  if (!headers) return unauthorized;

  try {
    const response = await callApi(path, {
      ...init, cache: "no-store",
      headers: init.body ? { ...headers, "Content-Type": "application/json" } : headers,
    });
    if (response.ok) return { status: "ok", data: (await response.json()) as T };
    if (response.status === 401) return unauthorized;
    if (response.status === 404) return { status: "not-found", message: "No se encontró el registro." };
    if (response.status === 400 || response.status === 409) {
      const { message } = (await response.json()) as { message?: unknown };
      if (typeof message === "string") return { status: "error", message };
    }
  } catch {
    return unavailable;
  }
  return unavailable;
}
