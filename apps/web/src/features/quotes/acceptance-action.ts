"use server";

import { callApi } from "@/lib/api";
import { publicQuoteApiPath } from "./public-quote-api";

type AcceptanceState = "idle" | "accepted" | "replaced" | "expired" | "missing" | "unavailable";

export async function acceptQuote(token: string): Promise<AcceptanceState> {
  if (token.length !== 80) return "missing";

  try {
    const response = await callApi(`${publicQuoteApiPath(token)}/accept`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: true }),
    });
    if (response.status === 404) return "missing";
    if (response.ok || response.status === 409) {
      const { status } = (await response.json()) as { status?: unknown };
      if (status === "accepted" || status === "replaced" || status === "expired") return status;
    }
  } catch {
    return "unavailable";
  }
  return "unavailable";
}
