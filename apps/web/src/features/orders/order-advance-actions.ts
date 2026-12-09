"use server";

import { revalidatePath } from "next/cache";
import { recordOrderAdvance, voidOrderAdvance, type OrderResult } from "./api";
import { EMPTY_ADVANCE, type AdvanceDraft, type AdvanceFormState, type OrderAdvance } from "./advance-types";

export async function recordOrderAdvanceAction(
  orderId: string,
  previous: AdvanceFormState<AdvanceDraft>,
  formData: FormData,
): Promise<AdvanceFormState<AdvanceDraft>> {
  const draft = {
    amountCop: readText(formData, "amountCop"),
    paidDate: readText(formData, "paidDate"),
    method: readText(formData, "method"),
  };
  const amountCop = Number(draft.amountCop);
  const state = { draft, attempt: previous.attempt + 1 };
  if (!/^\d+$/.test(draft.amountCop) || !Number.isSafeInteger(amountCop) || amountCop < 1) {
    return { ...state, feedback: { message: "Escribe un monto entero positivo en COP.", error: true } };
  }

  const result = await recordOrderAdvance(orderId, { ...draft, amountCop });
  const feedback = advanceFeedback(result, orderId, "Se registró el anticipo.");
  return { ...state, draft: feedback.error ? draft : EMPTY_ADVANCE, feedback };
}

export async function voidOrderAdvanceAction(
  orderId: string,
  advanceId: string,
  previous: AdvanceFormState<string>,
  formData: FormData,
): Promise<AdvanceFormState<string>> {
  const draft = readText(formData, "voidReason");
  const state = { draft, attempt: previous.attempt + 1 };
  if (draft.trim() === "") {
    return { ...state, feedback: { message: "Escribe el motivo de la anulación.", error: true } };
  }

  const result = await voidOrderAdvance(orderId, advanceId, draft);
  const feedback = advanceFeedback(result, orderId, "Se anuló el registro.");
  return { ...state, draft: feedback.error ? draft : "", feedback };
}

function advanceFeedback(
  result: OrderResult<OrderAdvance>,
  orderId: string,
  successMessage: string,
): NonNullable<AdvanceFormState<unknown>["feedback"]> {
  if (result.status === "ok") {
    revalidatePath(`/operacion/pedidos/${encodeURIComponent(orderId)}`);
    return { message: successMessage, error: false };
  }
  if (result.status === "invalid") return { message: result.message, error: true };
  if (result.status === "unauthorized") {
    return { message: "Tu sesión ya no es válida. Inicia sesión para volver a guardar.", error: true, sessionExpired: true };
  }
  if (result.status === "not-found") {
    return { message: "El pedido o el anticipo ya no está disponible.", error: true };
  }
  if (result.status === "conflict") {
    return { message: "El registro ya está anulado. Recarga el detalle para actualizar el historial.", error: true };
  }
  return { message: "No se pudo guardar. Inténtalo de nuevo.", error: true };
}

function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}
