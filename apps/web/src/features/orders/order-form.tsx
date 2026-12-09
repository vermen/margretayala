"use client";

import Link from "next/link";
import { useActionState, useState, type ComponentProps } from "react";
import { OrderConflict } from "./order-conflict";
import { orderCard, primaryButton, secondaryButton } from "./styles";
import { ORDER_CHANNELS, type Order, type OrderFormState } from "./types";

const FIELD =
  "w-full min-w-0 rounded-sm border border-brand-wine/40 bg-white px-3 py-2 text-base text-brand-wine focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-wine";
const INITIAL_STATE: OrderFormState = { message: null };

interface Line {
  id: number;
  description: string;
  quantity: string;
}

const EMPTY_LINE = { description: "", quantity: "1" };

interface OrderFormProps {
  order?: Order;
  saveAction: (previous: OrderFormState, formData: FormData) => Promise<OrderFormState>;
}

export function OrderForm({ order, saveAction }: OrderFormProps) {
  const [state, action, pending] = useActionState(saveAction, INITIAL_STATE);
  const [draft, setDraft] = useState(() => readFields(order));
  const [lines, setLines] = useState(() => readLines(order));
  const [nextLineId, setNextLineId] = useState(lines.length);
  const [version, setVersion] = useState(order?.version);
  const hasConflict = version !== undefined && state.conflictedVersion === version;

  function replaceDraft(current: Order) {
    const currentLines = readLines(current);
    setDraft(readFields(current));
    setLines(currentLines);
    setNextLineId(currentLines.length);
    setVersion(current.version);
  }

  function updateField(field: keyof typeof draft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function updateLine(id: number, field: "description" | "quantity", value: string) {
    setLines((current) => current.map((line) => line.id === id ? { ...line, [field]: value } : line));
  }

  function addLine() {
    setLines((current) => [...current, { id: nextLineId, ...EMPTY_LINE }]);
    setNextLineId((id) => id + 1);
  }

  return (
    <form action={action} className="grid gap-5">
      {version !== undefined && (
        <>
          <input type="hidden" name="version" value={version} />
          <p className="text-sm">Versión en edición: {version}</p>
        </>
      )}
      {hasConflict && order && (
        <OrderConflict orderId={order.id} message={state.message} onReplace={replaceDraft} />
      )}
      {state.message && !state.field && state.conflictedVersion === undefined && (
        <div role="alert" className="rounded-sm border-l-4 border-brand-raspberry bg-brand-pink/40 p-3 text-sm">
          <p>{state.message}</p>
          {state.sessionExpired && (
            <Link
              href="/operacion/acceso"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline focus-visible:outline-2"
            >
              Abrir acceso en otra pestaña
            </Link>
          )}
        </div>
      )}

      <fieldset disabled={pending} aria-labelledby="order-data" className={`${orderCard} grid min-w-0 gap-4`}>
        <h2 id="order-data" className="font-display text-2xl">Datos del pedido</h2>
        <Field label="Nombre de la clienta" name="customerName" required maxLength={200}
          value={draft.customerName} onChange={(event) => updateField("customerName", event.target.value)}
          error={state.field === "customerName" ? state.message : null} />
        <p className="text-sm">Indica al menos un teléfono o un correo de contacto.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teléfono" name="customerPhone" type="tel" maxLength={50}
            value={draft.customerPhone} onChange={(event) => updateField("customerPhone", event.target.value)}
            error={state.field === "customerPhone" ? state.message : null} />
          <Field label="Correo" name="customerEmail" type="email" maxLength={320}
            value={draft.customerEmail} onChange={(event) => updateField("customerEmail", event.target.value)} />
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            Canal de origen
            <select name="source" className={FIELD} required value={draft.source}
              onChange={(event) => updateField("source", event.target.value)}>
              <option value="" disabled>Selecciona un canal</option>
              {Object.entries(ORDER_CHANNELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <Field label="Fecha solicitada (no confirmada)" name="requestedDate" type="date"
            value={draft.requestedDate} onChange={(event) => updateField("requestedDate", event.target.value)} />
        </div>
      </fieldset>

      <fieldset disabled={pending} aria-labelledby="order-items" className={`${orderCard} grid min-w-0 gap-4`}>
        <h2 id="order-items" className="font-display text-2xl">Prendas</h2>
        {lines.map((line, index) => (
          <fieldset key={line.id} className="grid min-w-0 gap-3 rounded-sm border border-brand-wine/20 p-3">
            <legend className="px-1 text-sm font-semibold">Línea {index + 1}</legend>
            <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
              <Field label="Descripción" name="description" required maxLength={500}
                value={line.description} onChange={(event) => updateLine(line.id, "description", event.target.value)}
                error={state.field === `description-${index}` ? state.message : null} />
              <Field label="Cantidad" name="quantity" type="number" required min={1} max={999999} step={1}
                value={line.quantity} onChange={(event) => updateLine(line.id, "quantity", event.target.value)} />
            </div>
            {lines.length > 1 && (
              <button type="button" className={`${secondaryButton} justify-self-start`}
                onClick={() => setLines((current) => current.filter(({ id }) => id !== line.id))}>
                Quitar línea {index + 1}
              </button>
            )}
          </fieldset>
        ))}
        <button type="button" className={`${secondaryButton} justify-self-start`} onClick={addLine}>
          Añadir línea
        </button>
      </fieldset>

      <button type="submit" disabled={pending || hasConflict} className={`${primaryButton} sm:justify-self-start`}>
        {pending ? "Guardando…" : order ? "Guardar cambios" : "Guardar pedido"}
      </button>
    </form>
  );
}

function readFields(order?: Order) {
  return {
    customerName: order?.customerName ?? "",
    customerPhone: order?.customerPhone ?? "",
    customerEmail: order?.customerEmail ?? "",
    source: order?.source ?? "",
    requestedDate: order?.requestedDate ?? "",
  };
}

function readLines(order?: Order): Line[] {
  if (!order) return [{ id: 0, ...EMPTY_LINE }];
  return order.items.map(({ description, quantity }, id) => ({ id, description, quantity: String(quantity) }));
}

function Field({ label, error, ...props }: ComponentProps<"input"> & { label: string; error?: string | null }) {
  const errorId = error ? `${props.name}-error` : undefined;
  return (
    <div className="grid min-w-0 gap-1 text-sm font-medium">
      <label className="grid min-w-0 gap-1">
        {label}
        <input {...props} className={FIELD} aria-invalid={error ? true : undefined} aria-describedby={errorId} />
      </label>
      {error && <span id={errorId} role="alert" className="text-brand-raspberry">{error}</span>}
    </div>
  );
}
