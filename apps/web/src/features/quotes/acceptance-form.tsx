"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { orderField, orderNotice, primaryButton } from "@/features/orders/styles";
import { acceptQuote } from "./acceptance-action";
import { quoteAcceptedMessage } from "./types";

const messages = {
  accepted: quoteAcceptedMessage,
  replaced: "Esta versión fue reemplazada. Usa el enlace más reciente que te enviaron.",
  expired: "Esta cotización venció y ya no se puede aceptar.",
  missing: "No encontramos esta cotización. Revisa el enlace que te enviaron.",
};

type AcceptanceFormState = { result: "idle" | "accepted" | "replaced" | "expired" | "missing" | "invalid-email" | "unavailable"; email: string };

export function AcceptanceForm({ token }: { token: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<AcceptanceFormState, FormData>(async (_previous, form) => {
    const email = String(form.get("email") ?? "");
    const result = await acceptQuote(token, email);
    if (result === "accepted") router.refresh();
    return { result, email };
  }, { result: "idle", email: "" });
  if (state.result === "accepted" || state.result === "replaced" || state.result === "expired" || state.result === "missing") {
    return <p className={orderNotice} role="status">{messages[state.result]}</p>;
  }

  return (
    <form action={action} className="grid gap-2">
      <div className="mb-2 grid gap-3 rounded border border-brand-wine/25 bg-brand-cream/45 p-4">
        <p className="font-semibold text-brand-wine">Tus pedidos, siempre a mano</p>
        <p id="acceptance-email-help" className="text-sm">
          Déjanos tu correo y, justo después de aceptar, podrás crear tu contraseña y entrar a «Mis pedidos»:
        </p>
        <ul className="list-disc pl-5 text-sm">
          <li>Consulta tus prendas y la fecha de entrega acordada.</li>
          <li>Revisa los abonos que hayamos confirmado.</li>
          <li>Vuelve cuando quieras, sin buscar el enlace en WhatsApp.</li>
        </ul>
        <label className="grid gap-1 text-sm font-semibold">
          Correo electrónico <span className="font-normal">Opcional</span>
          <input name="email" type="email" autoComplete="email" maxLength={320} defaultValue={state.email}
            className={orderField} aria-describedby="acceptance-email-help"
            aria-invalid={state.result === "invalid-email" || undefined} />
        </label>
        {state.result === "invalid-email" && <p role="alert" className="text-sm font-semibold">
          Revisa tu correo o deja el campo vacío para aceptar sin cuenta.
        </p>}
        <p className="text-sm">Solo lo usaremos para tu acceso a «Mis pedidos». Si prefieres no dejarlo, puedes continuar igual.</p>
      </div>
      <p className="text-sm">Al aceptar no se realiza ningún pago ni se confirma la fecha de entrega.</p>
      {state.result === "unavailable" && <p className={orderNotice} role="alert">No pudimos registrar tu aceptación. Puedes intentarlo de nuevo.</p>}
      <button type="submit" className={`${primaryButton} sm:justify-self-start`} disabled={pending}>
        {pending ? "Registrando aceptación…" : "Aceptar cotización"}
      </button>
    </form>
  );
}
