"use server";

import { redirect } from "next/navigation";
import { endCustomerSession, signInCustomer } from "@/features/customer-orders/customer-session";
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

  const staff = await signIn(email, password);
  if (staff.ok) {
    await endCustomerSession();
    redirect("/operacion");
  }

  const customer = await signInCustomer(email, password);
  if (customer.ok) {
    await signOut();
    redirect("/mis-pedidos");
  }

  return {
    email,
    message: staff.reason === "unavailable" || customer.reason === "unavailable"
      ? MESSAGES.unavailable
      : MESSAGES.invalid,
  };
}

export async function logoutAction(): Promise<void> {
  await signOut();
  redirect("/operacion/acceso");
}
