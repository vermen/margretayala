"use server";

import { revalidatePath } from "next/cache";
import { loadCurrentOrderAction } from "./actions";
import { setOrderConfirmedDate } from "./api";
import type { OrderConfirmationState, OrderDelivery } from "./types";

export async function saveOrderConfirmationAction(
  id: string,
  previous: OrderConfirmationState,
  formData: FormData,
): Promise<OrderConfirmationState> {
  const intent = formData.get("intent");
  if (intent === "review") {
    const result = await loadCurrentOrderAction(id);
    if (!result.order) return { ...previous, message: result.message };

    return {
      ...previous,
      current: readDelivery(result.order),
      status: "reviewed",
      message: "Revisa las fechas actuales y decide si quieres guardar tu selección.",
      sessionExpired: false,
    };
  }

  if (intent !== "save" || previous.status === "conflict") return previous;

  const remove = formData.get("removeConfirmedDate") === "on";
  const value = formData.get("confirmedDate");
  if (!remove && (typeof value !== "string" || value === "")) {
    return withError(previous, "Elige una fecha de entrega.");
  }

  const confirmedDate = remove ? null : String(value);
  const result = await setOrderConfirmedDate(id, confirmedDate, previous.current.version);
  if (result.status === "ok") {
    revalidatePath("/operacion/pedidos");
    revalidatePath(`/operacion/pedidos/${encodeURIComponent(id)}`);
    return {
      current: readDelivery(result.data),
      lastSavedVersion: result.data.version,
      status: "saved",
      message: remove ? "Se retiró la fecha de entrega confirmada." : "Se guardó la fecha de entrega confirmada.",
    };
  }
  if (result.status === "conflict") {
    return {
      ...previous,
      status: "conflict",
      message: "El pedido cambió. Tu selección sigue intacta; consulta la versión actual antes de volver a guardar.",
    };
  }
  if (result.status === "unauthorized") {
    return withError(previous, "Tu sesión ya no es válida. Inicia sesión para volver a guardar.", true);
  }
  if (result.status === "invalid") return withError(previous, result.message);
  if (result.status === "not-found") return withError(previous, "El pedido ya no está disponible.");
  return withError(previous, "No se pudo guardar la fecha. Inténtalo de nuevo.");
}

function readDelivery({ requestedDate, confirmedDate, version }: OrderDelivery): OrderDelivery {
  return { requestedDate, confirmedDate, version };
}

function withError(previous: OrderConfirmationState, message: string, sessionExpired = false): OrderConfirmationState {
  return { ...previous, status: "error", message, sessionExpired };
}
