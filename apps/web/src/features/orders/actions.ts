"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createOrder, getOrder, updateOrder } from "./api";
import type { OrderDraft, OrderFormState } from "./types";

export async function createOrderAction(
  _previous: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  return saveOrder(formData);
}

export async function updateOrderAction(
  id: string,
  _previous: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  const version = Number(formData.get("version"));
  if (!Number.isSafeInteger(version) || version < 1) {
    return { message: "No se pudo identificar la versión del pedido." };
  }

  return saveOrder(formData, { id, version });
}

export async function loadCurrentOrderAction(id: string) {
  const result = await getOrder(id);
  if (result.status === "ok") return { order: result.data };
  if (result.status === "unauthorized") {
    return { message: "Tu sesión ya no es válida. Vuelve a iniciar sesión para consultar la versión actual." };
  }
  if (result.status === "not-found") return { message: "El pedido ya no está disponible." };
  return { message: "No se pudo consultar la versión actual. Inténtalo de nuevo." };
}

async function saveOrder(
  formData: FormData,
  edit?: { id: string; version: number },
): Promise<OrderFormState> {
  const draft = readDraft(formData);
  const issue = findRequiredFieldIssue(draft);
  if (issue) return issue;

  const result = edit ? await updateOrder(edit.id, draft, edit.version) : await createOrder(draft);
  if (result.status === "ok") {
    const detailPath = `/operacion/pedidos/${encodeURIComponent(result.data.id)}`;
    if (edit) revalidatePath(detailPath);
    redirect(detailPath);
  }
  if (result.status === "conflict" && edit) {
    return {
      message: "Otra persona guardó cambios en este pedido. Tu borrador sigue intacto.",
      conflictedVersion: edit.version,
    };
  }
  if (result.status === "unauthorized") {
    return {
      message: "Tu sesión ya no es válida. Inicia sesión para volver a guardar.",
      sessionExpired: true,
    };
  }
  if (result.status === "invalid") return { message: result.message };
  if (result.status === "not-found" && edit) return { message: "El pedido ya no está disponible." };
  return { message: "No se pudo guardar el pedido. Inténtalo de nuevo." };
}

function readDraft(formData: FormData): OrderDraft {
  const quantities = formData.getAll("quantity");

  return {
    customerChoice: String(formData.get("customerChoice") ?? ""),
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
