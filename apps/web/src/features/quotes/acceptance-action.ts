"use server";

import { redirect } from "next/navigation";
import { signOut } from "@/features/auth/session";
import { saveCustomerSession } from "@/features/customer-orders/customer-session";
import { callApi } from "@/lib/api";
import { publicQuoteApiPath } from "./public-quote-api";

type AcceptanceState = "idle" | "accepted" | "replaced" | "expired" | "missing" | "invalid-email" | "unavailable";

export type AccountState =
  | "invalid-email" | "invalid-password" | "account-exists" | "email-in-use" | "email-mismatch" | "unavailable";

export async function acceptQuote(token: string, email: string): Promise<AcceptanceState> {
  if (token.length !== 80) return "missing";

  try {
    const response = await callApi(`${publicQuoteApiPath(token)}/accept`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: true, email: email.trim() || null }),
    });
    if (response.status === 404) return "missing";
    if (response.status === 400) {
      const { status } = (await response.json()) as { status?: unknown };
      if (status === "invalid-email") return status;
    }
    if (response.ok || response.status === 409) {
      const { status } = (await response.json()) as { status?: unknown };
      if (status === "accepted" || status === "replaced" || status === "expired") return status;
    }
  } catch {
    return "unavailable";
  }
  return "unavailable";
}

export async function createAcceptanceAccount(
  token: string, email: string, password: string,
): Promise<AccountState> {
  if (token.length !== 80) return "unavailable";

  let session: { token: string; expiresAt: string } | null = null;
  try {
    const response = await callApi(`${publicQuoteApiPath(token)}/acceptance-account`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (response.ok) {
      session = (await response.json()) as { token: string; expiresAt: string };
    } else if (response.status === 400 || response.status === 409) {
      const { status } = (await response.json()) as { status?: unknown };
      if (status === "invalid-email" || status === "invalid-password" || status === "account-exists"
        || status === "email-in-use" || status === "email-mismatch") return status;
      return "unavailable";
    }
  } catch {
    return "unavailable";
  }
  if (!session) return "unavailable";

  await saveCustomerSession(session);
  await signOut();
  redirect("/mis-pedidos");
}
