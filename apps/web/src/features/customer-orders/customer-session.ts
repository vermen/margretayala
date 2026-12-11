import { cookies } from "next/headers";
import type { SignInOutcome } from "@/features/auth/session";
import { callApi } from "@/lib/api";
import type { CustomerOrdersView } from "./customer-orders";
import type { CustomerAdvanceReports, CustomerProfile } from "./customer-reports";

const customerCookie = "margret_customer_session";

export async function readCustomerSessionToken() {
  return (await cookies()).get(customerCookie)?.value ?? null;
}

export async function signInCustomer(email: string, password: string): Promise<SignInOutcome> {
  try {
    const response = await callApi("/customer-access/session", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (response.status === 401) return { ok: false, reason: "invalid_credentials" };
    if (!response.ok) return { ok: false, reason: "unavailable" };
    await saveCustomerSession(await response.json());
    return { ok: true };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export async function saveCustomerSession(session: { token: string; expiresAt: string }) {
  (await cookies()).set(customerCookie, session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(session.expiresAt),
  });
}

export async function loadCustomerOrders() {
  const token = await readCustomerSessionToken();
  if (!token) return { status: "signed-out" } as const;
  try {
    const response = await callApi("/customer-access/orders", {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status === 401) return { status: "signed-out" } as const;
    if (response.ok) return { status: "ok", view: (await response.json()) as CustomerOrdersView } as const;
  } catch {
    return { status: "unavailable" } as const;
  }
  return { status: "unavailable" } as const;
}

export async function loadCustomerReports(orderId: string) {
  const token = await readCustomerSessionToken();
  if (!token) return { status: "signed-out" } as const;
  try {
    const response = await callApi(`/customer-access/orders/${encodeURIComponent(orderId)}/advance-reports`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status === 401) return { status: "signed-out" } as const;
    if (response.ok) return { status: "ok", data: (await response.json()) as CustomerAdvanceReports } as const;
  } catch {
    return { status: "unavailable" } as const;
  }
  return { status: "unavailable" } as const;
}

export async function loadCustomerProfile() {
  const token = await readCustomerSessionToken();
  if (!token) return null;
  try {
    const response = await callApi("/customer-access/profile", {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.ok) return (await response.json()) as CustomerProfile;
  } catch {
    return null;
  }
  return null;
}

export async function endCustomerSession() {
  const store = await cookies();
  const token = store.get(customerCookie)?.value;
  store.delete(customerCookie);
  if (!token) return;
  await callApi("/customer-access/session", {
    method: "DELETE",
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => undefined);
}
