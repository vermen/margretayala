"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { loginAction } from "./actions";
import type { LoginState } from "./types";

const INITIAL_STATE: LoginState = { email: "", message: null };

const FIELD_CLASS =
  "w-full rounded-sm border border-brand-wine/25 bg-white px-3 py-2 text-base text-brand-wine outline-none focus-visible:border-brand-wine focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-wine";

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, INITIAL_STATE);
  const hasError = state.message !== null;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {hasError ? (
        <p
          id="login-error"
          role="alert"
          className="rounded-sm border-l-4 border-brand-raspberry bg-brand-pink/40 px-3 py-2 text-sm text-brand-wine"
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium text-brand-wine">
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state.email}
          required
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? "login-error" : undefined}
          className={FIELD_CLASS}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm font-medium text-brand-wine">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? "login-error" : undefined}
          className={FIELD_CLASS}
        />
      </div>

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-1 w-full rounded-sm bg-brand-wine px-4 py-3 text-base font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-wine disabled:opacity-60"
    >
      {pending ? "Entrando…" : "Entrar"}
    </button>
  );
}
