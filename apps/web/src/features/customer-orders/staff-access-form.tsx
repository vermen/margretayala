"use client";

import { useActionState } from "react";
import { primaryButton, secondaryButton } from "@/features/orders/styles";
import { manageCustomerAccess } from "./staff-access-actions";

export function StaffAccessForm({ customerId, orderId, invitationEmail, pendingLink, revokeOnly = false }: {
  customerId: string;
  orderId?: string;
  invitationEmail?: string | null;
  pendingLink: boolean;
  revokeOnly?: boolean;
}) {
  const [state, submit, pending] = useActionState(manageCustomerAccess.bind(null, { customerId, orderId }), {});
  const hasLink = Boolean(state.link || (pendingLink && !state.revoked));
  const canPrepare = !revokeOnly && (!orderId || Boolean(invitationEmail));

  return (
    <div className="grid gap-3">
      {orderId && (invitationEmail ? (
        <p className="break-all"><strong>Correo compartido por el cliente:</strong> {invitationEmail}</p>
      ) : <p className="text-sm">No hay un correo disponible para invitar desde este pedido. El cliente puede seguir usando su enlace de cotización.</p>)}
      {(canPrepare || hasLink) && <form action={submit} className="grid gap-3">
        {canPrepare && !orderId && <label className="grid gap-1">
          Correo para recuperar el acceso
          <input name="email" type="email" autoComplete="off" required maxLength={320}
            className="rounded border border-brand-wine/40 p-2" />
        </label>}
        {canPrepare && <label className="flex items-start gap-2">
          <input name="confirmed" type="checkbox" required className="mt-1" />
          {orderId ? "Verifiqué que este correo corresponde al titular de la ficha."
            : "Verifiqué al titular presencialmente y confirmé que controla este correo."}
        </label>}
        <div className="flex flex-wrap gap-2">
          {canPrepare && <button type="submit" disabled={pending} className={primaryButton}>
            {hasLink ? "Reemplazar enlace" : orderId ? "Preparar invitación" : "Preparar recuperación"}
          </button>}
          {hasLink && (
            <button type="submit" name="operation" value="revoke" formNoValidate disabled={pending} className={secondaryButton}>
              Revocar enlace
            </button>
          )}
        </div>
      </form>}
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
          ) : null}
        </div>
      )}
    </div>
  );
}
