"use server";

import { redirect } from "next/navigation";
import { createOrder } from "./api";
import type { OrderDraft, OrderFormState } from "./types";

export async function createOrderAction(
  _previous: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  const draft = readDraft(formData);
  const issue = findRequiredFieldIssue(draft);
  if (issue) return issue;

  const result = await createOrder(draft);
  if (result.status === "ok") {
    redirect(`/operacion/pedidos/${encodeURIComponent(result.order.id)}`);
  }
  if (result.status === "unauthorized") {
    return {
      message: "Tu sesión ya no es válida. Inicia sesión para volver a guardar.",
      sessionExpired: true,
    };
  }
  if (result.status === "invalid") return { message: result.message };
  return { message: "No se pudo guardar el pedido. Inténtalo de nuevo." };
}

function readDraft(formData: FormData): OrderDraft {
  const quantities = formData.getAll("quantity");

  return {
    customerName: String(formData.get("customerName") ?? "").trim(),
    customerPhone: String(formData.get("customerPhone") ?? "").trim(),
    customerEmail: String(formData.get("customerEmail") ?? "").trim(),
    source: String(formData.get("source") ?? ""),
    requestedDate: String(formData.get("requestedDate") ?? ""),
    items: formData.getAll("description").map((description, index) => ({
      description: String(description).trim(),
      quantity: Number(quantities[index]),
    })),
  };
}

function findRequiredFieldIssue(draft: OrderDraft): OrderFormState | null {
  if (!draft.customerName) {
    return { field: "customerName", message: "Escribe el nombre de la clienta." };
  }
  if (!draft.customerPhone && !draft.customerEmail) {
    return { field: "customerPhone", message: "Indica un teléfono o un correo de contacto." };
  }
  const blankLine = draft.items.findIndex((item) => !item.description);
  if (blankLine !== -1) {
    return {
      field: `description-${blankLine}`,
      message: `Escribe la descripción de la línea ${blankLine + 1}.`,
    };
  }
  return null;
}
