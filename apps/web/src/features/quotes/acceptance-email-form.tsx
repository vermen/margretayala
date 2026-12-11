"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { orderField, orderNotice, primaryButton } from "@/features/orders/styles";
import { saveAcceptanceEmail } from "./acceptance-action";

type EmailFormState = { result: "idle" | "saved" | "invalid-email" | "unavailable"; email: string };

export function AcceptanceEmailForm({ token }: { token: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<EmailFormState, FormData>(async (_previous, form) => {
    const email = String(form.get("email") ?? "");
    const result = await saveAcceptanceEmail(token, email);
    if (result === "saved") router.refresh();
    return { result, email };
  }, { result: "idle", email: "" });

  if (state.result === "saved") {
    return <p className={orderNotice} role="status">
      Guardamos tu correo. Cuando confirmes tu primer abono podremos invitarte a «Mis pedidos».
    </p>;
  }

  return (
    <form action={action} className="grid gap-3 rounded border border-brand-wine/25 bg-brand-cream/45 p-4">
      <div className="grid gap-2">
        <p className="font-semibold text-brand-wine">¿Quieres tener tus pedidos a mano?</p>
        <p className="text-sm">
          Déjanos tu correo y, cuando confirmes tu primer abono, podrás activar «Mis pedidos» para ver tus prendas,
          los abonos confirmados y la fecha de entrega acordada sin buscar el enlace en WhatsApp.
        </p>
      </div>
      <label className="grid gap-1 text-sm font-semibold">
        Correo electrónico
        <input name="email" type="email" autoComplete="email" required maxLength={320} defaultValue={state.email}
          className={orderField} aria-invalid={state.result === "invalid-email" || undefined} />
      </label>
      <p className="text-sm">Solo lo usaremos para tu acceso a «Mis pedidos». Tu enlace actual sigue funcionando igual.</p>
      {state.result === "invalid-email" && <p role="alert" className="text-sm font-semibold">
        Revisa tu correo e inténtalo de nuevo.
      </p>}
      {state.result === "unavailable" && <p className={orderNotice} role="alert">
        No pudimos guardar tu correo. Inténtalo de nuevo.
      </p>}
      <button type="submit" disabled={pending} className={`${primaryButton} sm:justify-self-start`}>
        {pending ? "Guardando…" : "Guardar mi correo"}
      </button>
    </form>
  );
}
