"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { loginAction } from "./actions";
import type { LoginState } from "./types";

const INITIAL_STATE: LoginState = { email: "", message: null };

const FIELD_CLASS =
  "w-full rounded-sm border border-brand-wine/25 bg-white px-3 py-2.5 text-base text-brand-wine outline-none transition-colors focus-visible:border-brand-wine focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-wine disabled:bg-brand-cream/60 disabled:text-brand-wine/60";

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, INITIAL_STATE);
  const hasError = state.message !== null;

  return (
    <form action={formAction} className="grid gap-5">
      {hasError ? (
        <p
          id="login-error"
          role="alert"
          className="rounded-sm border-l-4 border-brand-raspberry bg-brand-pink/40 px-3 py-2 text-sm leading-relaxed text-brand-wine"
        >
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-semibold text-brand-wine">
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state.email}
          required
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? "login-error" : undefined}
          className={FIELD_CLASS}
        />
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="password" className="text-sm font-semibold text-brand-wine">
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
      className="mt-1 inline-flex w-full items-center justify-center rounded-sm bg-brand-wine px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-raspberry focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-wine disabled:cursor-not-allowed disabled:bg-brand-wine/70"
    >
      {pending ? "Entrando…" : "Entrar"}
    </button>
  );
}
