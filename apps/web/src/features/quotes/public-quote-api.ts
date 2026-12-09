import { callApi } from "@/lib/api";
import type { PublicQuote } from "./types";

export const privateQuoteHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

export function publicQuoteApiPath(token: string): string {
  return `/public/quotes/${encodeURIComponent(token)}`;
}

export async function readPublicQuote(token: string): Promise<PublicQuote | { status: "missing" | "unavailable" }> {
  if (token.length !== 80) return { status: "missing" };
  try {
    const response = await callApi(publicQuoteApiPath(token), { cache: "no-store" });
    if (response.status === 404) return { status: "missing" };
    if (!response.ok) return { status: "unavailable" };
    return (await response.json()) as PublicQuote;
  } catch {
    return { status: "unavailable" };
  }
}
