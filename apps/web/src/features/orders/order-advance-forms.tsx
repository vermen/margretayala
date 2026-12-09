"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ADVANCE_METHODS, EMPTY_ADVANCE, type AdvanceDraft, type AdvanceFormState } from "./advance-types";
import { recordOrderAdvanceAction, voidOrderAdvanceAction } from "./order-advance-actions";
import { orderField, orderNotice, primaryButton, secondaryButton } from "./styles";

export function RecordAdvanceForm({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState(recordOrderAdvanceAction.bind(null, orderId), {
    draft: EMPTY_ADVANCE,
    attempt: 0,
  } satisfies AdvanceFormState<AdvanceDraft>);

  return (
    <form action={action} className="grid min-w-0 gap-3 rounded-sm border border-brand-wine/20 p-3 sm:p-4">
      <h3 id="record-advance" className="font-semibold">Registrar anticipo</h3>
      <AdvanceFeedback feedback={state.feedback} />
      <fieldset key={state.attempt} disabled={pending} aria-labelledby="record-advance" className="grid min-w-0 gap-3 sm:grid-cols-2">
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
          Monto en COP
          <input name="amountCop" type="number" min={1} step={1} required defaultValue={state.draft.amountCop}
            className={`${orderField} font-normal`} />
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
          Fecha efectiva del pago
          <input name="paidDate" type="date" required defaultValue={state.draft.paidDate}
            aria-describedby="paid-date-hint" className={`${orderField} font-normal`} />
        </label>
        <p id="paid-date-hint" className="text-sm sm:col-span-2">Usa el día en que recibiste el pago. Debe ser hoy o anterior en Colombia.</p>
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
          Medio de pago
          <select name="method" required defaultValue={state.draft.method} className={`${orderField} font-normal`}>
            <option value="" disabled>Selecciona un medio</option>
            {Object.entries(ADVANCE_METHODS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </fieldset>
      <button type="submit" disabled={pending} className={`${primaryButton} sm:justify-self-start`}>
        {pending ? "Registrando…" : "Registrar anticipo"}
      </button>
    </form>
  );
}

export function VoidAdvanceForm({ orderId, advanceId }: { orderId: string; advanceId: string }) {
  const [state, action, pending] = useActionState(voidOrderAdvanceAction.bind(null, orderId, advanceId), {
    draft: "",
    attempt: 0,
  } satisfies AdvanceFormState<string>);
  const reasonHintId = `void-hint-${advanceId}`;

  return (
    <details>
      <summary className={`${secondaryButton} cursor-pointer`}>Anular registro</summary>
      <form action={action} className="mt-3 grid min-w-0 gap-3">
        <p id={reasonHintId} className="text-sm">Anular corrige el registro. No devuelve dinero.</p>
        <AdvanceFeedback feedback={state.feedback} />
        <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
          Motivo de la anulación
          <textarea key={state.attempt} name="voidReason" required defaultValue={state.draft} rows={3}
            aria-describedby={reasonHintId} disabled={pending} className={`${orderField} font-normal`} />
        </label>
        <button type="submit" disabled={pending} className={`${primaryButton} sm:justify-self-start`}>
          {pending ? "Anulando…" : "Confirmar anulación"}
        </button>
      </form>
    </details>
  );
}

function AdvanceFeedback({ feedback }: { feedback: AdvanceFormState<unknown>["feedback"] }) {
  if (!feedback) return null;

  return (
    <div className={`${orderNotice} grid gap-2`} role={feedback.error ? "alert" : "status"}>
      <p>{feedback.message}</p>
      {feedback.sessionExpired && (
        <Link href="/operacion/acceso" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
          Abrir acceso en otra pestaña
        </Link>
      )}
    </div>
  );
}
