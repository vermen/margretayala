"use client";

import { useActionState, useState } from "react";
import { CustomerPicker, type ProfileChoice } from "@/features/customers/customer-picker";
import { orderCard, orderField, orderNotice, primaryButton } from "@/features/orders/styles";
import type { OrderSummary } from "@/features/orders/types";
import { getMeasurementFields, type MeasurementProfile } from "@/features/quote-requests/types";
import { saveQuote } from "./actions";

export interface QuoteFormProps {
  origin: { requestId?: string; orderId?: string };
  defaults?: {
    customerName?: string; whatsapp?: string; description?: string; measurementProfile?: MeasurementProfile | null;
    bustCm?: number | null; waistCm?: number | null; hipCm?: number | null;
  };
  orders?: OrderSummary[];
}

export function QuoteForm({ origin, defaults, orders = [] }: QuoteFormProps) {
  const measurementFields = getMeasurementFields(defaults?.measurementProfile);
  const [message, action, pending] = useActionState(saveQuote.bind(null, origin), "");
  const [choice, setChoice] = useState<ProfileChoice>(null);
  const [draft, setDraft] = useState({
    customerName: defaults?.customerName ?? "",
    whatsapp: defaults?.whatsapp ?? "",
    description: defaults?.description ?? "",
    priceCop: "",
    validUntil: "",
    measurementSource: measurementFields.some(({ name }) => defaults?.[name] != null) ? "entered" : "none",
    bustCm: String(defaults?.bustCm ?? ""),
    waistCm: String(defaults?.waistCm ?? ""),
    hipCm: String(defaults?.hipCm ?? ""),
    orderId: "",
  });
  const verified = choice && choice !== "new" ? choice : null;
  const canReuse = !!verified && measurementFields.some(({ name }) => verified[name] !== null);

  function update(name: keyof typeof draft, value: string) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function choose(profile: ProfileChoice) {
    setChoice(profile);
    setDraft((current) => ({
      ...current,
      customerName: profile && profile !== "new" ? profile.name : current.customerName,
      measurementSource: current.measurementSource === "verified" ? "none" : current.measurementSource,
    }));
  }

  return (
    <form action={action} className={`${orderCard} grid gap-4`}>
      <label className="grid gap-1 text-sm font-semibold">
        Descripción de la prenda
        <textarea name="description" required maxLength={800} rows={3} className={orderField}
          value={draft.description} onChange={(event) => update("description", event.target.value)} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">
          Precio final en COP
          <input name="priceCop" required inputMode="numeric" maxLength={12} className={orderField}
            value={draft.priceCop} onChange={(event) => update("priceCop", event.target.value)} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Vigente hasta (fecha de Colombia)
          <input name="validUntil" required type="date" className={orderField}
            value={draft.validUntil} onChange={(event) => update("validUntil", event.target.value)} />
        </label>
      </div>
      <label className="grid gap-1 text-sm font-semibold">
        WhatsApp
        <input name="whatsapp" type="tel" required readOnly={!!origin.requestId} maxLength={50} className={orderField}
          value={draft.whatsapp} onChange={(event) => { update("whatsapp", event.target.value); choose(null); }} />
      </label>
      <CustomerPicker whatsapp={draft.whatsapp} choice={choice} onChoice={choose} />
      <label className="grid gap-1 text-sm font-semibold">
        Nombre del cliente
        <input name="customerName" required maxLength={200} className={orderField} readOnly={!!verified}
          value={draft.customerName} onChange={(event) => update("customerName", event.target.value)} />
      </label>
      {!origin.orderId && orders.length > 0 && (
        <label className="grid gap-1 text-sm font-semibold">
          Pedido previo (opcional)
          <select className={orderField} name="orderId" value={draft.orderId} onChange={(event) => update("orderId", event.target.value)}>
            <option value="">Sin pedido previo</option>
            {orders.map((order) => <option key={order.id} value={order.id}>{order.customerName} · {order.createdAt.slice(0, 10)} · {order.id.slice(0, 8)}</option>)}
          </select>
        </label>
      )}
      <label className="grid gap-1 text-sm font-semibold">
        Medidas de la cotización
        <select name="measurementSource" className={orderField} value={draft.measurementSource}
          onChange={(event) => update("measurementSource", event.target.value)}>
          <option value="none">Sin medidas</option>
          <option value="entered">Ingresar o usar las medidas declaradas</option>
          <option value="verified" disabled={!canReuse}>Copiar medidas verificadas de la ficha</option>
        </select>
      </label>
      {draft.measurementSource === "entered" && (
        <div className="grid gap-3 sm:grid-cols-3">
          {measurementFields.map(({ name, label }) => (
            <label key={name} className="grid gap-1 text-sm">
              {label} (cm, opcional)
              <input name={name} className={orderField} inputMode="decimal" maxLength={6} value={draft[name]}
                onChange={(event) => update(name, event.target.value)} />
            </label>
          ))}
        </div>
      )}
      {verified && draft.measurementSource === "verified" && (
        <p className="text-sm">{measurementFields.flatMap(({ name, label }) => verified[name] === null ? [] : [`${label}: ${verified[name]} cm`]).join(" · ")}</p>
      )}
      {message && <p role="alert" className={orderNotice}>{message}</p>}
      <button type="submit" className={`${primaryButton} justify-self-start`} disabled={pending}>{pending ? "Guardando…" : "Guardar precio y continuar"}</button>
    </form>
  );
}
