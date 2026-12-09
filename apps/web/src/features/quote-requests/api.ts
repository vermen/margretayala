import { getSessionHeaders } from "@/features/auth/session";
import { callApi } from "@/lib/api";
import type { QuoteRequest, QuoteRequestSummary } from "./types";

type RequestResult<T> =
  | { status: "ok"; data: T }
  | { status: "unauthorized" | "not-found" | "unavailable" };

export function getQuoteRequests() {
  return readQuoteRequests<QuoteRequestSummary[]>("/quote-requests");
}

export function getQuoteRequest(id: string) {
  return readQuoteRequests<QuoteRequest>(`/quote-requests/${encodeURIComponent(id)}`);
}

async function readQuoteRequests<T>(path: string): Promise<RequestResult<T>> {
  const headers = await getSessionHeaders();
  if (!headers) return { status: "unauthorized" };

  try {
    const response = await callApi(path, { headers, cache: "no-store" });
    if (response.status === 401) return { status: "unauthorized" };
    if (response.status === 404) return { status: "not-found" };
    if (!response.ok) return { status: "unavailable" };
    return { status: "ok", data: (await response.json()) as T };
  } catch {
    return { status: "unavailable" };
  }
}
