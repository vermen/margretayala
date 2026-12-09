"use server";

import { redirect } from "next/navigation";
import { callStaffApi } from "@/lib/staff-api";
import type { Customer } from "./types";

export async function lookupCustomer(whatsapp: string) {
  const search = whatsapp.trim();
  if (!search || search.length > 50) return { status: "error", message: "Indica un WhatsApp válido." } as const;
  return callStaffApi<Customer>(`/customers/by-whatsapp/${encodeURIComponent(search)}`);
}

export async function saveCustomer(id: string, version: number, _previous: string, formData: FormData) {
  const result = await callStaffApi<{ saved: true }>(`/customers/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ ...Object.fromEntries(formData), version }),
  });
  if (result.status === "ok") redirect("/operacion/clientes");
  return result.message;
}
