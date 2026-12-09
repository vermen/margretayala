import { getSessionHeaders } from "@/features/auth/session";
import { callApi } from "@/lib/api";
import type { Order, OrderDraft, OrderSummary } from "./types";

type OrderResult<Data> =
  | { status: "ok"; data: Data }
  | { status: "unauthorized" | "not-found" | "unavailable" | "conflict" }
  | { status: "invalid"; message: string };

export function createOrder(draft: OrderDraft): Promise<OrderResult<Order>> {
  return requestOrdersApi("/orders", { method: "POST", body: JSON.stringify(draft) });
}

export function getOrder(id: string): Promise<OrderResult<Order>> {
  return requestOrdersApi(`/orders/${encodeURIComponent(id)}`);
}

export function updateOrder(id: string, draft: OrderDraft, version: number): Promise<OrderResult<Order>> {
  return requestOrdersApi(`/orders/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ ...draft, version }),
  });
}

export function setOrderConfirmedDate(id: string, confirmedDate: string | null, version: number) {
  return requestOrdersApi<Order>(`/orders/${encodeURIComponent(id)}/confirmed-date`, {
    method: "PATCH",
    body: JSON.stringify({ confirmedDate, version }),
  });
}

export function getRecentOrders(): Promise<OrderResult<OrderSummary[]>> {
  return requestOrdersApi("/orders");
}

async function requestOrdersApi<Data>(
  path: string,
  init: RequestInit = {},
): Promise<OrderResult<Data>> {
  const headers = await getSessionHeaders();
  if (!headers) return { status: "unauthorized" };

  try {
    const response = await callApi(path, {
      ...init,
      cache: "no-store",
      headers: init.body ? { ...headers, "Content-Type": "application/json" } : headers,
    });

    if (response.ok) return { status: "ok", data: (await response.json()) as Data };
    if (response.status === 401) return { status: "unauthorized" };
    if (response.status === 404) return { status: "not-found" };
    if (response.status === 409) return { status: "conflict" };
    if (response.status === 400) {
      const { message } = (await response.json()) as { message?: unknown };
      return {
        status: "invalid",
        message: typeof message === "string" ? message : "Revisa los datos del pedido.",
      };
    }
  } catch {
    return { status: "unavailable" };
  }

  return { status: "unavailable" };
}
