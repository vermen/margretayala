"use server";

import { redirect } from "next/navigation";
import { signOut } from "@/features/auth/session";
import { callApi } from "@/lib/api";
import { endCustomerSession, saveCustomerSession } from "./customer-session";

export type AccessFormState = { message?: string; error?: boolean; codeRequested?: boolean };

export async function submitCustomerAccess(
  previous: AccessFormState, form: FormData,
): Promise<AccessFormState> {
  const token = String(form.get("token") ?? "");
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return { message: "Abre el enlace completo que te compartió el equipo.", error: true };
  }

  const verify = form.get("operation") === "verify";
  const code = String(form.get("code") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const state = { codeRequested: previous.codeRequested || verify };
  if (verify && !/^\d{6}$/.test(code)) {
    return { ...state, message: "Escribe los seis dígitos del código.", error: true };
  }
  if (verify && (password.length < 12 || password.length > 128)) {
    return { ...state, message: "La contraseña debe tener entre 12 y 128 caracteres.", error: true };
  }
  if (verify && password !== form.get("confirmation")) {
    return { ...state, message: "Las contraseñas no coinciden.", error: true };
  }

  try {
    const response = await callApi(verify ? "/customer-access/complete-link" : "/customer-access/codes", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(verify ? { token, code, password } : { token }),
    });
    if (!verify && response.ok) {
      return {
        ...state,
        codeRequested: true,
        message: "Si el enlace sigue vigente, recibirás un código en el correo acordado.",
      };
    }
    if (verify && response.ok) {
      await saveCustomerSession(await response.json());
      await signOut();
    } else if (response.status === 400 || response.status === 401) {
      return { ...state, message: "Revisa el enlace y el código. Si el código venció, puedes pedir otro.", error: true };
    } else {
      return { ...state, message: "El acceso no está disponible ahora. Inténtalo más tarde.", error: true };
    }
  } catch {
    return { ...state, message: "El acceso no está disponible ahora. Inténtalo más tarde.", error: true };
  }
  redirect("/mis-pedidos");
}

export async function signOutCustomer() {
  await endCustomerSession();
  redirect("/mis-pedidos");
}
