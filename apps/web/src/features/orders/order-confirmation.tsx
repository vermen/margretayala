"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveOrderConfirmationAction } from "./order-confirmation-actions";
import { OrderDeliveryDates } from "./order-delivery-dates";
import { orderCard, orderField, orderHeading, orderNotice, primaryButton, secondaryButton } from "./styles";
import type { OrderConfirmationState, OrderDelivery } from "./types";

export function OrderConfirmation({ orderId, delivery }: { orderId: string; delivery: OrderDelivery }) {
  const [state, action, pending] = useActionState(saveOrderConfirmationAction.bind(null, orderId), {
    current: delivery,
    lastSavedVersion: delivery.version,
    status: "idle",
    message: null,
  } satisfies OrderConfirmationState);
  const conflict = state.status === "conflict";
  const reviewed = state.status === "reviewed";

  return (
    <section className={`${orderCard} grid min-w-0 gap-4`} aria-labelledby="order-confirmation">
      <h2 id="order-confirmation" className={orderHeading}>Confirmación de entrega</h2>
      <div className="grid gap-2" role={reviewed ? "region" : undefined} aria-label={reviewed ? "Versión actual del pedido" : undefined}>
        {reviewed && <p className="text-sm font-semibold">Versión actual: {state.current.version}</p>}
        {conflict && <p className="text-sm font-semibold">Última versión consultada: {state.current.version}</p>}
        <OrderDeliveryDates dates={state.current} />
      </div>
      {state.message && (
        <div className={`${orderNotice} grid gap-2`} role={conflict || state.status === "error" ? "alert" : "status"}>
          <p>{state.message}</p>
          {state.sessionExpired && (
            <Link href="/operacion/acceso" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
              Abrir acceso en otra pestaña
            </Link>
          )}
        </div>
      )}
      <form action={action} className="grid min-w-0 gap-3">
        {conflict && (
          <button type="submit" name="intent" value="review" formNoValidate disabled={pending}
            className={`${secondaryButton} sm:justify-self-start`}>
            {pending ? "Consultando versión actual…" : "Consultar versión actual"}
          </button>
        )}
        <ConfirmationFields
          key={state.lastSavedVersion}
          confirmedDate={state.current.confirmedDate}
          conflict={conflict}
          pending={pending}
        />
      </form>
    </section>
  );
}

function ConfirmationFields({ confirmedDate, conflict, pending }: {
  confirmedDate: string | null;
  conflict: boolean;
  pending: boolean;
}) {
  const [draft, setDraft] = useState(confirmedDate ?? "");
  const [remove, setRemove] = useState(false);

  return (
    <fieldset disabled={pending} className="grid min-w-0 gap-3">
      <label className="grid min-w-0 gap-1.5 text-sm font-semibold sm:max-w-xs">
        {conflict ? "Fecha elegida (borrador)" : "Nueva fecha de entrega"}
        <input type="date" name="confirmedDate" value={draft}
          onChange={(event) => setDraft(event.target.value)} required={!remove} disabled={remove}
          aria-describedby="order-confirmation-hint" className={`${orderField} font-normal`} />
      </label>
      <p id="order-confirmation-hint" className="text-sm">
        Elige hoy o una fecha posterior según la hora de Colombia. Guardar no notifica a la clienta.
      </p>
      {(confirmedDate !== null || remove) && (
        <button type="button" onClick={() => setRemove(!remove)} className={`${secondaryButton} sm:justify-self-start`}>
          {remove ? "Cancelar retiro" : "Preparar retiro de la fecha"}
        </button>
      )}
      {remove && (
        <>
          <input type="hidden" name="removeConfirmedDate" value="on" />
          <p className="text-sm font-semibold">Retiro pendiente: se aplicará cuando pulses «Retirar confirmación».</p>
        </>
      )}
      <button type="submit" name="intent" value="save" disabled={conflict || pending}
        className={`${primaryButton} sm:justify-self-start`}>
        {pending && !conflict ? "Guardando…" : remove ? "Retirar confirmación" : "Guardar fecha de entrega"}
      </button>
    </fieldset>
  );
}
