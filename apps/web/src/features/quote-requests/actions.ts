"use server";

import { callApi } from "@/lib/api";
import { getMeasurementFields } from "./types";

type FormState = { status: "idle" | "error" | "success"; message?: string };

export async function submitQuoteRequest(_previous: FormState, formData: FormData): Promise<FormState> {
  const measurementPreference = formData.get("measurementPreference");
  const measurementProfile = formData.get("measurementProfile");
  if (measurementProfile !== "female" && measurementProfile !== "male" && measurementProfile !== "unspecified") {
    return { status: "error", message: "Elige una opción para las medidas o selecciona «Prefiero no indicar»." };
  }
  const garmentType = formData.get("garmentType");
  if (garmentType !== "upper" && garmentType !== "lower" && garmentType !== "dress" && garmentType !== "other") {
    return { status: "error", message: "Elige el tipo de prenda." };
  }
  const measurements = measurementPreference === "share"
    ? Object.fromEntries(getMeasurementFields(measurementProfile, garmentType).map(({ name }) => [name, formData.get(name)]))
    : {};

  try {
    const response = await callApi("/quote-requests/with-measurements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        whatsapp: formData.get("whatsapp"),
        description: formData.get("description"),
        measurementPreference,
        measurementProfile,
        garmentType,
        ...measurements,
      }),
    });
    if (response.ok) return { status: "success" };
    if (response.status === 404) {
      return { status: "error", message: "Esta versión del servicio todavía no puede guardar la opción de medidas. Avisa al equipo. Tu solicitud no se envió." };
    }
    if (response.status === 400) {
      const payload = (await response.json()) as { message?: unknown };
      if (typeof payload.message === "string") return { status: "error", message: payload.message };
    }
  } catch {
    // El formulario conserva los datos si el servicio no responde.
  }
  return { status: "error", message: "No pudimos enviar la solicitud. Inténtalo de nuevo." };
}
