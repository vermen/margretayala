"use client";

import { useActionState } from "react";
import { primaryButton, secondaryButton } from "@/features/orders/styles";
import { manageCustomerAccess } from "./staff-access-actions";

export function StaffAccessForm({ customerId, orderId, pendingLink, revokeOnly = false }: {
  customerId: string;
  orderId?: string;
  pendingLink: boolean;
  revokeOnly?: boolean;
}) {
  const [state, submit, pending] = useActionState(manageCustomerAccess.bind(null, { customerId, orderId }), {});
  const hasLink = Boolean(state.link || (pendingLink && !state.revoked));

  return (
    <div className="grid gap-3">
      <form action={submit} className="grid gap-3">
        {!revokeOnly && <label className="grid gap-1">
          Correo personal acordado
          <input name="email" type="email" autoComplete="off" required maxLength={320}
            className="rounded border border-brand-wine/40 p-2" />
        </label>}
        {!revokeOnly && <label className="flex items-start gap-2">
          <input name="confirmed" type="checkbox" required className="mt-1" />
          {orderId ? "Confirmé la ficha y acordé este correo con el titular."
            : "Verifiqué al titular presencialmente, acordé este correo y confirmé su WhatsApp en la ficha."}
        </label>}
        <div className="flex flex-wrap gap-2">
          {!revokeOnly && <button type="submit" disabled={pending} className={primaryButton}>
            {hasLink ? "Reemplazar enlace" : orderId ? "Preparar invitación" : "Preparar recuperación"}
          </button>}
          {hasLink && (
            <button type="submit" name="operation" value="revoke" formNoValidate disabled={pending} className={secondaryButton}>
              Revocar enlace
            </button>
          )}
        </div>
      </form>
      {state.message && <p role={state.error ? "alert" : "status"}>{state.message}</p>}
      {state.link && (
        <div className="grid gap-2" role="status">
          <label className="grid gap-1">
            Enlace privado · vence en 48 horas
            <input value={state.link} readOnly onFocus={(event) => event.currentTarget.select()}
              className="min-w-0 rounded border border-brand-wine/40 px-2 py-1" />
          </label>
          {state.whatsapp ? (
            <a href={state.whatsapp} target="_blank" rel="noopener noreferrer" className={`${secondaryButton} w-fit`}>
              Abrir WhatsApp para enviar
            </a>
          ) : <p>Enlace local para pruebas; no lo envíes a clientes.</p>}
        </div>
      )}
    </div>
  );
}
