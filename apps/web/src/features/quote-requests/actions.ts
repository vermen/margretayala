"use server";

import { callApi } from "@/lib/api";
import { measurementFields } from "./types";

type FormState = { status: "idle" | "error" | "success"; message?: string };

export async function submitQuoteRequest(_previous: FormState, formData: FormData): Promise<FormState> {
  const measurementPreference = formData.get("measurementPreference");
  const measurements = measurementPreference === "share"
    ? Object.fromEntries(measurementFields.map(({ name }) => [name, formData.get(name)]))
    : {};

  try {
    const response = await callApi("/quote-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        whatsapp: formData.get("whatsapp"),
        description: formData.get("description"),
        measurementPreference,
        ...measurements,
      }),
    });
    if (response.ok) return { status: "success" };
    if (response.status === 400) {
      const payload = (await response.json()) as { message?: unknown };
      if (typeof payload.message === "string") return { status: "error", message: payload.message };
    }
  } catch {
    // El formulario conserva los datos si el servicio no responde.
  }
  return { status: "error", message: "No pudimos enviar la solicitud. Inténtalo de nuevo." };
}
