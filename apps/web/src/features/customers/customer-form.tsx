"use client";

import { useActionState, useState } from "react";
import { orderCard, orderField, orderNotice, primaryButton } from "@/features/orders/styles";
import { getMeasurementFields } from "@/features/quote-requests/types";
import { saveCustomer } from "./actions";
import type { Customer } from "./types";

export function CustomerForm({ customer }: { customer: Customer }) {
  const [message, save, pending] = useActionState(saveCustomer.bind(null, customer.id, customer.version), "");
  const fields = [
    { name: "name", label: "Nombre", value: customer.name, required: true, maxLength: 200 },
    { name: "whatsapp", label: "WhatsApp", value: customer.whatsapp, required: true, maxLength: 35 },
    ...getMeasurementFields().map(({ name, label }) => ({
      name, label: `${label} verificado (cm, opcional)`, value: String(customer[name] ?? ""), required: false, maxLength: 6,
    })),
  ];
  const [draft, setDraft] = useState(() => Object.fromEntries(fields.map(({ name, value }) => [name, value])));

  return (
    <form action={save} className={`${orderCard} grid gap-4`}>
      <p>Registra solo las medidas que el equipo haya comprobado. Las medidas de cotizaciones anteriores no cambian al guardar esta ficha.</p>
      {fields.map(({ name, label, required, maxLength }) => (
        <label key={name} className="grid gap-1 text-sm font-semibold">
          {label}
          <input
            name={name} required={required} maxLength={maxLength} className={orderField}
            inputMode={name === "whatsapp" ? "tel" : required ? "text" : "decimal"}
            value={draft[name]} onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
          />
        </label>
      ))}
      {message && <p role="alert" className={orderNotice}>{message}</p>}
      <button type="submit" className={`${primaryButton} justify-self-start`} disabled={pending}>Guardar ficha</button>
    </form>
  );
}
