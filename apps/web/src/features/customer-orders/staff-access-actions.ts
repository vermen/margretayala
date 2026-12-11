"use server";

import { getQuoteWebOrigin, isLoopback } from "@/features/quotes/share-link";
import { callStaffApi } from "@/lib/staff-api";

export type StaffAccessState = {
  message?: string;
  error?: boolean;
  link?: string;
  whatsapp?: string;
  revoked?: boolean;
};

export async function manageCustomerAccess(
  target: { customerId: string; orderId?: string }, _previous: StaffAccessState, form: FormData,
): Promise<StaffAccessState> {
  const customerId = encodeURIComponent(target.customerId);
  if (form.get("operation") === "revoke") {
    const result = await callStaffApi(`/staff/customer-access/${customerId}/link`, { method: "DELETE" });
    return result.status === "ok"
      ? { revoked: true, message: "Enlace revocado." }
      : { error: true, message: result.message };
  }

  const origin = getQuoteWebOrigin() ?? (process.env.NODE_ENV === "development" ? new URL("http://localhost:3000") : null);
  if (!origin || (process.env.NODE_ENV === "production" && isLoopback(origin))) {
    return { error: true, message: "Configura la dirección pública antes de preparar el enlace." };
  }
  const path = target.orderId
    ? `/staff/customer-access/invite/${encodeURIComponent(target.orderId)}`
    : `/staff/customer-access/recover/${customerId}`;
  const result = await callStaffApi<{ token: string; whatsapp: string; deliveryReady: boolean }>(path, {
    method: "POST",
    body: JSON.stringify({
      confirmed: form.get("confirmed") === "on",
      ...(target.orderId ? {} : { email: form.get("email") }),
    }),
  });
  if (result.status !== "ok") return { error: true, message: result.message };

  const link = new URL("/mis-pedidos/activar", origin);
  link.hash = result.data.token;
  if (!result.data.deliveryReady) return { link: link.href, message: "Enlace preparado. No lo compartas todavía: el envío de códigos por correo no está configurado." };
  if (isLoopback(origin)) return { link: link.href };

  const chat = new URL(`https://wa.me/${result.data.whatsapp.replace(/^\+/, "")}`);
  chat.searchParams.set("text", `Hola, este es tu enlace privado de Mis pedidos de Margret Ayala. Úsalo en las próximas 48 horas: ${link.href}`);
  return { link: link.href, whatsapp: chat.href };
}
