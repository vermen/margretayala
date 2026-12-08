"use server";

import { redirect } from "next/navigation";
import { signIn, signOut } from "./session";
import type { LoginState } from "./types";

const MESSAGES = {
  missing: "Escribe tu correo y contraseña.",
  invalid: "Correo o contraseña incorrectos.",
  unavailable: "No se pudo iniciar sesión. Inténtalo de nuevo en un momento.",
} as const;

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { email, message: MESSAGES.missing };
  }

  const outcome = await signIn(email, password);

  if (!outcome.ok) {
    return {
      email,
      message:
        outcome.reason === "invalid_credentials" ? MESSAGES.invalid : MESSAGES.unavailable,
    };
  }

  redirect("/operacion");
}

export async function logoutAction(): Promise<void> {
  await signOut();
  redirect("/operacion/acceso");
}
