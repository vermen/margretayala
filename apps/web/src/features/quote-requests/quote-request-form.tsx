"use client";

import { useActionState, useState } from "react";
import { orderCard, orderField, orderNotice, primaryButton } from "@/features/orders/styles";
import { submitQuoteRequest } from "./actions";
import { getMeasurementFields, measurementProfileLabels } from "./types";

export function QuoteRequestForm() {
  const [state, action, pending] = useActionState(submitQuoteRequest, { status: "idle" });
  const [whatsapp, setWhatsApp] = useState("");
  const [description, setDescription] = useState("");
  const [preference, setPreference] = useState("");
  const [profile, setProfile] = useState("");
  const [measurements, setMeasurements] = useState({ bustCm: "", waistCm: "", hipCm: "" });

  if (state.status === "success") {
    return <p role="status" className={orderCard}>Recibimos tu solicitud. El equipo la revisará antes de preparar la cotización.</p>;
  }

  return (
    <form action={action} onReset={(event) => event.preventDefault()} className={`${orderCard} grid gap-5`}>
      <label className="grid gap-1 text-sm font-semibold">
        WhatsApp (obligatorio)
        <input
          className={orderField}
          name="whatsapp"
          type="tel"
          autoComplete="tel"
          aria-describedby="whatsapp-hint"
          maxLength={35}
          required
          value={whatsapp}
          onChange={(event) => setWhatsApp(event.target.value)}
        />
        <span id="whatsapp-hint" className="font-normal">Si tu número no es de Colombia, incluye el prefijo del país.</span>
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Describe la prenda (obligatorio)
        <textarea
          className={orderField}
          name="description"
          rows={4}
          maxLength={800}
          required
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Sexo de la persona que usará la prenda
        <select name="measurementProfile" className={orderField} value={profile} required aria-describedby="measurement-profile-hint"
          onChange={(event) => setProfile(event.target.value)}>
          <option value="" disabled>Selecciona una opción</option>
          {Object.entries(measurementProfileLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <span id="measurement-profile-hint" className="font-normal">Se usa para mostrar las medidas. Puedes elegir no indicarlo.</span>
      </label>
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-semibold">¿Cómo prefieres compartir tus medidas?</legend>
        {[
          { value: "share", label: "Quiero compartir mis medidas" },
          { value: "help", label: "Prefiero pedir ayuda" },
        ].map(({ value, label }) => (
          <label key={value} className="flex min-h-9 items-center gap-2 text-sm">
            <input type="radio" name="measurementPreference" required value={value} checked={preference === value} onChange={() => setPreference(value)} />
            {label}
          </label>
        ))}
      </fieldset>
      {preference === "share" && (
        <fieldset className="grid min-w-0 gap-3 sm:grid-cols-3">
          <legend className="mb-2 text-sm font-semibold">Medidas en centímetros (todas opcionales)</legend>
          {getMeasurementFields(profile).map(({ name, label }) => (
            <label key={name} className="grid gap-1 text-sm">
              {label}
              <input
                name={name}
                inputMode="decimal"
                maxLength={6}
                className={orderField}
                value={measurements[name]}
                onChange={(event) => setMeasurements({ ...measurements, [name]: event.target.value })}
              />
            </label>
          ))}
        </fieldset>
      )}
      {state.message && <p role="alert" className={orderNotice}>{state.message}</p>}
      <button type="submit" className={primaryButton} disabled={pending}>
        {pending ? "Enviando…" : "Enviar solicitud"}
      </button>
    </form>
  );
}
