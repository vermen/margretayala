"use client";

import { useActionState, useState } from "react";
import { orderField, primaryButton } from "@/features/orders/styles";
import { changeCustomerPassword, saveCustomerProfile, type PasswordFormState, type ProfileFormState } from "./customer-actions";
import type { CustomerProfile } from "./customer-reports";

const initialProfile: ProfileFormState = { status: "idle" };
const initialPassword: PasswordFormState = { status: "idle" };
const savedNotice = "rounded-sm border-l-4 border-brand-wine bg-brand-cream/70 p-4 text-sm";

export function CustomerProfileForm({ profile }: { profile: CustomerProfile }) {
  const [profileState, saveProfile, savingProfile] = useActionState(saveCustomerProfile, initialProfile);
  const [passwordState, savePassword, savingPassword] = useActionState(changeCustomerPassword, initialPassword);
  const current = profileState.profile ?? profile;
  const [name, setName] = useState(profile.name);
  const [whatsapp, setWhatsapp] = useState(profile.whatsapp);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form action={saveProfile} className="grid content-start gap-3">
        <h3 className="font-display text-xl text-brand-wine">Datos de contacto</h3>
        <input type="hidden" name="version" value={current.version} />
        <label className="grid gap-1 text-sm font-semibold">
          Nombre completo
          <input name="name" value={name} onChange={(event) => setName(event.target.value)}
            required maxLength={200} autoComplete="name" className={orderField} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          WhatsApp
          <input
            name="whatsapp" type="tel" value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} required maxLength={50}
            autoComplete="tel" className={orderField}
            aria-describedby="profile-whatsapp-hint"
          />
          <span id="profile-whatsapp-hint" className="font-normal">
            Si tu número no es de Colombia, incluye el prefijo del país.
          </span>
        </label>
        {profileState.message && (
          <p role="status" className={profileState.status === "error" ? "text-sm font-semibold text-brand-raspberry" : savedNotice}>
            {profileState.message}
          </p>
        )}
        <button type="submit" className={`${primaryButton} justify-self-start`} disabled={savingProfile}>
          {savingProfile ? "Guardando…" : "Guardar datos"}
        </button>
      </form>

      <form action={savePassword} className="grid content-start gap-3">
        <h3 className="font-display text-xl text-brand-wine">Contraseña</h3>
        <label className="grid gap-1 text-sm font-semibold">
          Contraseña actual
          <input name="currentPassword" type="password" required autoComplete="current-password" className={orderField} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Contraseña nueva
          <input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className={orderField} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Repite la contraseña nueva
          <input name="confirmation" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className={orderField} />
        </label>
        <p className="text-sm">Entre 12 y 128 caracteres. Al cambiarla, se cierran las demás sesiones abiertas.</p>
        {passwordState.message && (
          <p role="status" className={passwordState.status === "error" ? "text-sm font-semibold text-brand-raspberry" : savedNotice}>
            {passwordState.message}
          </p>
        )}
        <button type="submit" className={`${primaryButton} justify-self-start`} disabled={savingPassword}>
          {savingPassword ? "Guardando…" : "Cambiar contraseña"}
        </button>
      </form>
    </div>
  );
}
