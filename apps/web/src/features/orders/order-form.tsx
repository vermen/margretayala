"use client";

import Link from "next/link";
import { useActionState, useState, type ComponentProps } from "react";
import { CustomerPicker, type ProfileChoice } from "@/features/customers/customer-picker";
import { OrderConflict } from "./order-conflict";
import { orderCard, orderField, orderHeading, orderNotice, primaryButton, secondaryButton } from "./styles";
import { ORDER_CHANNELS, type Order, type OrderFormState } from "./types";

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
  const [profile, setProfile] = useState<ProfileChoice>(null);
  const hasConflict = version !== undefined && state.conflictedVersion === version;

  function replaceDraft(current: Order) {
    const currentLines = readLines(current);
    setDraft(readFields(current));
    setLines(currentLines);
    setNextLineId(currentLines.length);
    setVersion(current.version);
  }

  function updateField(field: keyof typeof draft, value: string) {
    if (field === "customerPhone") setProfile(null);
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
          <p className="justify-self-start rounded-sm bg-white px-3 py-2 text-sm font-semibold tabular-nums">Versión en edición: {version}</p>
        </>
      )}
      {hasConflict && order && (
        <OrderConflict orderId={order.id} message={state.message} onReplace={replaceDraft} />
      )}
      {state.message && !state.field && state.conflictedVersion === undefined && (
        <div role="alert" className={`${orderNotice} grid gap-2`}>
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
        <h2 id="order-data" className={orderHeading}>Datos del pedido</h2>
        <Field label="Nombre de la clienta" name="customerName" required maxLength={200}
          value={draft.customerName} onChange={(event) => updateField("customerName", event.target.value)}
          error={state.field === "customerName" ? state.message : null} />
        <p id="contact-hint" className="text-sm leading-relaxed text-brand-wine/85">Indica al menos un teléfono o un correo de contacto.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teléfono" name="customerPhone" type="tel" maxLength={50} aria-describedby="contact-hint"
            value={draft.customerPhone} onChange={(event) => updateField("customerPhone", event.target.value)}
            error={state.field === "customerPhone" ? state.message : null} />
          <Field label="Correo" name="customerEmail" type="email" maxLength={320} aria-describedby="contact-hint"
            value={draft.customerEmail} onChange={(event) => updateField("customerEmail", event.target.value)} />
          <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
            Canal de origen
            <select name="source" className={orderField} required value={draft.source}
              onChange={(event) => updateField("source", event.target.value)}>
              <option value="" disabled>Selecciona un canal</option>
              {Object.entries(ORDER_CHANNELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <Field label="Fecha solicitada" name="requestedDate" type="date"
            value={draft.requestedDate} onChange={(event) => updateField("requestedDate", event.target.value)} />
        </div>
      </fieldset>

      {!order && (
        <fieldset disabled={pending} className={`${orderCard} grid min-w-0 gap-3`}>
          <h2 className={orderHeading}>Ficha interna (opcional)</h2>
          <p className="text-sm">Si el teléfono del pedido es el WhatsApp de la clienta, puedes buscar o crear su ficha sin pedirle una cuenta.</p>
          <CustomerPicker whatsapp={draft.customerPhone} choice={profile} onChoice={setProfile} />
        </fieldset>
      )}

      <fieldset disabled={pending} aria-labelledby="order-items" className={`${orderCard} grid min-w-0 gap-4`}>
        <h2 id="order-items" className={orderHeading}>Prendas</h2>
        {lines.map((line, index) => (
          <fieldset key={line.id} className="grid min-w-0 gap-3 rounded-sm border border-brand-wine/20 bg-brand-cream/30 p-3 sm:p-4">
            <legend className="rounded-sm bg-brand-pink/35 px-2 py-1 text-xs font-semibold">Línea {index + 1}</legend>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_7rem]">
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
  const describedBy = [props["aria-describedby"], errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className="grid min-w-0 gap-1.5 text-sm">
      <label className="grid min-w-0 gap-1.5 font-semibold">
        {label}
        <input {...props} className={`${orderField} font-normal`} aria-invalid={error ? true : undefined} aria-describedby={describedBy} />
      </label>
      {error && <span id={errorId} role="alert" className="text-brand-raspberry">{error}</span>}
    </div>
  );
}
