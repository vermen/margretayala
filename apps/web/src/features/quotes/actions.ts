"use server";

import { redirect } from "next/navigation";
import { callStaffApi } from "@/lib/staff-api";

export async function saveQuote(
  origin: { requestId?: string; orderId?: string },
  _previous: string,
  formData: FormData,
): Promise<string> {
  const values = Object.fromEntries(formData);
  if (!values.customerChoice) return "Busca y confirma una ficha, o confirma que vas a crearla.";
  const price = String(values.priceCop ?? "").trim();
  if (!/^\d{1,12}$/.test(price)) return "Indica el precio en COP sin separadores ni decimales.";

  const result = await callStaffApi<{ id: string }>("/quotes", {
    method: "POST",
    body: JSON.stringify({ ...values, ...origin, orderId: origin.orderId ?? (values.orderId || null), priceCop: Number(price) }),
  });
  if (result.status === "ok") redirect(`/operacion/cotizaciones/${encodeURIComponent(result.data.id)}`);
  return result.message;
}
