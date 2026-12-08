import { getSessionHeaders } from "@/features/auth/session";
import { callApi } from "@/lib/api";
import type { Order, OrderDraft } from "./types";

type OrderResult =
  | { status: "ok"; order: Order }
  | { status: "unauthorized" | "not-found" | "unavailable" }
  | { status: "invalid"; message: string };

export function createOrder(draft: OrderDraft): Promise<OrderResult> {
  return requestOrder("/orders", { method: "POST", body: JSON.stringify(draft) });
}

export function getOrder(id: string): Promise<OrderResult> {
  return requestOrder(`/orders/${encodeURIComponent(id)}`);
}

async function requestOrder(path: string, init: RequestInit = {}): Promise<OrderResult> {
  const headers = await getSessionHeaders();
  if (!headers) return { status: "unauthorized" };

  try {
    const response = await callApi(path, {
      ...init,
      cache: "no-store",
      headers: init.body ? { ...headers, "Content-Type": "application/json" } : headers,
    });

    if (response.ok) return { status: "ok", order: (await response.json()) as Order };
    if (response.status === 401) return { status: "unauthorized" };
    if (response.status === 404) return { status: "not-found" };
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
