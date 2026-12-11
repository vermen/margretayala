"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signOut } from "@/features/auth/session";
import { callApi } from "@/lib/api";
import type { CustomerProfile } from "./customer-reports";
import { endCustomerSession, readCustomerSessionToken, saveCustomerSession } from "./customer-session";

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

export type ProfileFormState = {
  status: "idle" | "saved" | "error";
  message?: string;
  profile?: CustomerProfile;
};

export async function saveCustomerProfile(_previous: ProfileFormState, form: FormData): Promise<ProfileFormState> {
  const token = await readCustomerSessionToken();
  if (!token) return { status: "error", message: "Tu sesión terminó. Vuelve a entrar para guardar." };

  try {
    const response = await callApi("/customer-access/profile", {
      method: "PATCH",
      cache: "no-store",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: form.get("name"),
        whatsapp: form.get("whatsapp"),
        version: Number(form.get("version")),
      }),
    });
    if (response.ok) {
      const profile = (await response.json()) as CustomerProfile;
      revalidatePath("/mis-pedidos");
      return { status: "saved", message: "Tus datos quedaron guardados.", profile };
    }
    if (response.status === 401) return { status: "error", message: "Tu sesión terminó. Vuelve a entrar." };
    const payload = (await response.json().catch(() => ({}))) as { message?: unknown };
    return {
      status: "error",
      message: typeof payload.message === "string" ? payload.message : "No pudimos guardar tus datos. Inténtalo de nuevo.",
    };
  } catch {
    return { status: "error", message: "No pudimos guardar tus datos. Inténtalo de nuevo." };
  }
}

export type PasswordFormState = { status: "idle" | "saved" | "error"; message?: string };

export async function changeCustomerPassword(_previous: PasswordFormState, form: FormData): Promise<PasswordFormState> {
  const token = await readCustomerSessionToken();
  if (!token) return { status: "error", message: "Tu sesión terminó. Vuelve a entrar para cambiar la contraseña." };

  const password = String(form.get("password") ?? "");
  if (password.length < 12 || password.length > 128) {
    return { status: "error", message: "La contraseña nueva debe tener entre 12 y 128 caracteres." };
  }
  if (password !== form.get("confirmation")) {
    return { status: "error", message: "Las contraseñas nuevas no coinciden." };
  }

  try {
    const response = await callApi("/customer-access/password", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ currentPassword: form.get("currentPassword"), password }),
    });
    if (response.ok) return { status: "saved", message: "Tu contraseña quedó actualizada." };
    if (response.status === 401) return { status: "error", message: "Tu sesión terminó. Vuelve a entrar." };
    const payload = (await response.json().catch(() => ({}))) as { message?: unknown };
    return {
      status: "error",
      message: typeof payload.message === "string" ? payload.message : "No pudimos cambiar la contraseña.",
    };
  } catch {
    return { status: "error", message: "No pudimos cambiar la contraseña. Inténtalo de nuevo." };
  }
}
