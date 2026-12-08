import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/login-form";
import { getSessionAccount } from "@/features/auth/session";

export const instant = false;

export default async function AccessPage() {
  const account = await getSessionAccount();
  if (account) {
    redirect("/operacion");
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-brand-cream px-4 py-12">
      <section className="w-full max-w-sm">
        <header className="mb-8 text-center">
          <p className="font-display text-3xl leading-tight text-brand-wine">Margret Ayala</p>
          <h1 className="mt-3 text-sm font-medium uppercase tracking-[0.18em] text-brand-raspberry">
            Acceso al panel
          </h1>
        </header>

        <div className="rounded-sm border border-brand-wine/15 bg-white p-6 shadow-sm">
          <p className="mb-6 text-sm text-brand-wine/80">
            Entra con la cuenta interna asignada al equipo.
          </p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
