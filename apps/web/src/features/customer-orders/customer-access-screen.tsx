import Link from "next/link";
import { LoginForm } from "@/features/auth/login-form";
import { CustomerAccessForm } from "./customer-access-form";

export function CustomerAccessScreen({ invited = false }: { invited?: boolean }) {
  return (
    <main className="mx-auto grid w-full max-w-lg gap-4 px-4 py-8 text-brand-wine">
      <Link href="/" className="w-fit underline underline-offset-4">Volver al inicio</Link>
      <div className="grid gap-4 rounded-lg border border-brand-wine/30 bg-white p-5 sm:p-8">
        <h1 className="editorial-type text-4xl">{invited ? "Configura tu acceso" : "Mis pedidos"}</h1>
        <p>{invited
          ? "Verifica el correo acordado con el equipo y crea tu contraseña."
          : "Entra con el correo y la contraseña de tu cuenta."}</p>
        {invited ? <CustomerAccessForm /> : <LoginForm />}
        {!invited && <p className="text-sm">¿Olvidaste tu contraseña, perdiste el correo o aún no tienes contraseña? Contacta al equipo para recuperar tu acceso.</p>}
        {invited && <Link href="/mis-pedidos" className="w-fit underline underline-offset-4">Volver a Mis pedidos</Link>}
      </div>
    </main>
  );
}
