"use client";

import { useActionState } from "react";
import { primaryButton, secondaryButton } from "@/features/orders/styles";
import { submitCustomerAccess } from "./customer-actions";

export function CustomerAccessForm() {
  const [state, submit, pending] = useActionState(submitCustomerAccess, {});

  function submitForm(formData: FormData) {
    formData.set("token", window.location.hash.slice(1));
    submit(formData);
  }

  return (
    <form action={submitForm} className="grid gap-4">
      {state.codeRequested && (
        <>
          <label className="grid gap-1">
            Código de seis dígitos
            <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required
              className="rounded border border-brand-wine/40 bg-white p-2" />
          </label>
          <label className="grid gap-1">
            Nueva contraseña (mínimo 12 caracteres)
            <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required
              className="rounded border border-brand-wine/40 bg-white p-2" />
          </label>
          <label className="grid gap-1">
            Confirma tu contraseña
            <input name="confirmation" type="password" autoComplete="new-password" minLength={12} maxLength={128} required
              className="rounded border border-brand-wine/40 bg-white p-2" />
          </label>
          <button type="submit" name="operation" value="verify" disabled={pending} className={primaryButton}>
            Guardar contraseña y entrar
          </button>
        </>
      )}
      <button type="submit" name="operation" value="send" formNoValidate disabled={pending}
        className={state.codeRequested ? secondaryButton : primaryButton}>
        {state.codeRequested ? "Solicitar otro código" : "Enviar código"}
      </button>
      {state.message && <p role={state.error ? "alert" : "status"}>{state.message}</p>}
    </form>
  );
}
