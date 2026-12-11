"use client";

import { useActionState } from "react";
import Link from "next/link";
import { orderField, primaryButton } from "@/features/orders/styles";
import { createAcceptanceAccount, type AccountState } from "./acceptance-action";

type AccountFormState = { result: AccountState | "idle" | "password-mismatch"; email: string };

const messages: Record<AccountState, string> = {
  "invalid-email": "Revisa tu correo e inténtalo de nuevo.",
  "invalid-password": "La contraseña debe tener entre 12 y 128 caracteres.",
  "account-exists": "Ya tienes una cuenta con esta ficha. Entra con tu correo y tu contraseña.",
  "email-in-use": "Ese correo ya está vinculado a otra cuenta. Usa uno diferente o contacta al equipo.",
  "email-mismatch": "Usa el mismo correo que dejaste al aceptar la cotización.",
  unavailable: "No pudimos crear tu cuenta. Inténtalo de nuevo.",
};

export function AcceptanceAccountForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<AccountFormState, FormData>(async (_previous, form) => {
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    if (password !== form.get("confirmation")) return { result: "password-mismatch", email };
    return { result: await createAcceptanceAccount(token, email, password), email };
  }, { result: "idle", email: "" });

  return (
    <form action={action} className="grid gap-3 rounded border border-brand-wine/25 bg-brand-cream/45 p-4">
      <div className="grid gap-2">
        <p className="font-semibold text-brand-wine">Crea tu cuenta y entra a «Mis pedidos»</p>
        <p className="text-sm">
          Con tu correo y una contraseña podrás ver tus prendas, los abonos confirmados y la fecha de entrega
          acordada cuando quieras, sin buscar este enlace.
        </p>
      </div>
      <label className="grid gap-1 text-sm font-semibold">
        Correo electrónico
        <input name="email" type="email" autoComplete="email" required maxLength={320} defaultValue={state.email}
          className={orderField} aria-invalid={state.result === "invalid-email" || undefined} />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Contraseña (mínimo 12 caracteres)
        <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required
          className={orderField} aria-invalid={state.result === "invalid-password" || undefined} />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Confirma tu contraseña
        <input name="confirmation" type="password" autoComplete="new-password" minLength={12} maxLength={128} required
          className={orderField} aria-invalid={state.result === "password-mismatch" || undefined} />
      </label>
      <p className="text-sm">Solo lo usaremos para tu acceso a «Mis pedidos». Tu enlace actual sigue funcionando igual.</p>
      {state.result === "password-mismatch" && <p role="alert" className="text-sm font-semibold">
        Las contraseñas no coinciden.
      </p>}
      {state.result !== "idle" && state.result !== "password-mismatch" && <p role="alert" className="text-sm font-semibold">
        {messages[state.result]}
      </p>}
      {state.result === "account-exists" && <Link href="/mis-pedidos" className="w-fit underline underline-offset-4">
        Entrar a Mis pedidos
      </Link>}
      <button type="submit" disabled={pending} className={`${primaryButton} sm:justify-self-start`}>
        {pending ? "Creando tu cuenta…" : "Crear mi cuenta y entrar"}
      </button>
    </form>
  );
}
