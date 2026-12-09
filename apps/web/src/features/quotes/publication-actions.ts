"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { callStaffApi } from "@/lib/staff-api";
import { getQuoteWebOrigin } from "./share-link";

export async function publishQuote(id: string, revision: number): Promise<string> {
  if (!getQuoteWebOrigin()) return "Falta configurar la dirección web para generar el enlace privado.";
  return save(id, "publication", "POST", { revision });
}

export async function reportQuoteSent(id: string, version: number): Promise<string> {
  return save(id, `publication/${version}/sent`, "POST", {});
}

export async function updateQuoteDraft(id: string, revision: number, _previous: string, formData: FormData): Promise<string> {
  const price = String(formData.get("priceCop") ?? "").trim();
  if (!/^\d{1,12}$/.test(price)) return "Indica el precio en COP sin separadores ni decimales.";
  return save(id, "draft", "PUT", {
    revision, priceCop: Number(price), validUntil: formData.get("validUntil"), description: formData.get("description"),
  });
}

async function save(id: string, endpoint: string, method: "POST" | "PUT", body: Record<string, unknown>): Promise<string> {
  const safeId = encodeURIComponent(id);
  const result = await callStaffApi(`/quotes/${safeId}/${endpoint}`, { method, body: JSON.stringify(body) });
  if (result.status !== "ok") return result.message;
  const path = `/operacion/cotizaciones/${safeId}`;
  revalidatePath(path);
  redirect(path);
}
