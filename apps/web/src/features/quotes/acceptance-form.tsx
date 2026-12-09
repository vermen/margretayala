"use client";

import { useActionState } from "react";
import { orderNotice, primaryButton } from "@/features/orders/styles";
import { acceptQuote } from "./acceptance-action";
import { quoteAcceptedMessage } from "./types";

const messages = {
  accepted: quoteAcceptedMessage,
  replaced: "Esta versión fue reemplazada. Usa el enlace más reciente que te enviaron.",
  expired: "Esta cotización venció y ya no se puede aceptar.",
  missing: "No encontramos esta cotización. Revisa el enlace que te enviaron.",
};

export function AcceptanceForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(acceptQuote.bind(null, token), "idle");
  if (state !== "idle" && state !== "unavailable") {
    return <p className={orderNotice} role="status">{messages[state]}</p>;
  }

  return (
    <form action={action} className="grid gap-2">
      <p className="text-sm">Al aceptar no se realiza ningún pago ni se confirma la fecha de entrega.</p>
      {state === "unavailable" && <p className={orderNotice} role="alert">No pudimos registrar tu aceptación. Puedes intentarlo de nuevo.</p>}
      <button type="submit" className={`${primaryButton} sm:justify-self-start`} disabled={pending}>
        {pending ? "Registrando aceptación…" : "Aceptar cotización"}
      </button>
    </form>
  );
}
