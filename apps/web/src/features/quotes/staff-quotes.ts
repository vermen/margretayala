import { callStaffApi, type StaffResult } from "@/lib/staff-api";
import type { QuoteSummary } from "./types";

type QuoteScope = { orderId: string } | { requestId: string };
type QuoteListEntry = Omit<QuoteSummary, "orderId" | "requestId"> & Partial<Pick<QuoteSummary, "orderId" | "requestId">>;

const QUOTE_DETAIL_BATCH_SIZE = 6;
const linkError = { status: "error", message: "No se pudo verificar a qué registro pertenecen las cotizaciones." } as const;

export async function getStaffQuotes(scope?: QuoteScope): Promise<StaffResult<QuoteSummary[]>> {
  const query = scope ? `?${new URLSearchParams(scope)}` : "";
  const list = await callStaffApi<QuoteListEntry[]>(`/quotes${query}`);
  if (list.status !== "ok") return list;

  const entries = list.data;
  const quotes = entries.every(hasQuoteLinks) ? { status: "ok", data: entries } as const : await resolveQuoteLinks(entries);
  if (quotes.status !== "ok" || !scope) return quotes;
  const data = "requestId" in scope
    ? quotes.data.filter((quote) => quote.requestId === scope.requestId)
    : quotes.data.filter((quote) => quote.orderId === scope.orderId);
  return { status: "ok", data };
}

function hasQuoteLinks(quote: QuoteListEntry): quote is QuoteSummary {
  return quote.requestId !== undefined && quote.orderId !== undefined;
}

async function resolveQuoteLinks(list: QuoteListEntry[]): Promise<StaffResult<QuoteSummary[]>> {
  const resolved: QuoteSummary[] = [];
  for (let offset = 0; offset < list.length; offset += QUOTE_DETAIL_BATCH_SIZE) {
    const batch = list.slice(offset, offset + QUOTE_DETAIL_BATCH_SIZE);
    const results = await Promise.all(batch.map(resolveQuoteLink));
    for (const result of results) {
      if (result.status !== "ok") return result;
      resolved.push(result.data);
    }
  }
  return { status: "ok", data: resolved };
}

async function resolveQuoteLink(quote: QuoteListEntry): Promise<StaffResult<QuoteSummary>> {
  if (hasQuoteLinks(quote)) return { status: "ok", data: quote };
  const detail = await callStaffApi<QuoteListEntry>(`/quotes/${encodeURIComponent(quote.id)}`);
  if (detail.status === "unauthorized") return detail;
  if (detail.status !== "ok" || detail.data.id !== quote.id || !hasQuoteLinks(detail.data)) return linkError;
  const { requestId, orderId, acceptedAt } = detail.data;
  return { status: "ok", data: { ...quote, requestId, orderId, acceptedAt } };
}

export function preferredQuote(quotes: QuoteSummary[]) {
  return quotes.find((quote) => quote.acceptedAt) ?? quotes[0];
}

export function quoteDetailPath(id: string) {
  return `/operacion/cotizaciones/${encodeURIComponent(id)}`;
}
