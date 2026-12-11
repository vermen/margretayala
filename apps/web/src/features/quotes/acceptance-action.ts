"use server";

import { callApi } from "@/lib/api";
import { publicQuoteApiPath } from "./public-quote-api";

type AcceptanceState = "idle" | "accepted" | "replaced" | "expired" | "missing" | "invalid-email" | "unavailable";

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

export async function saveAcceptanceEmail(token: string, email: string): Promise<"saved" | "invalid-email" | "unavailable"> {
  if (token.length !== 80) return "unavailable";

  try {
    const response = await callApi(`${publicQuoteApiPath(token)}/acceptance-email`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (response.ok || response.status === 409) {
      const { status } = (await response.json()) as { status?: unknown };
      if (status === "saved" || status === "already-saved") return "saved";
    }
    if (response.status === 400) return "invalid-email";
  } catch {
    return "unavailable";
  }
  return "unavailable";
}
