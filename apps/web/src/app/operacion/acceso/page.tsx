import Link from "next/link";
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
    <main className="workflow-type flex flex-1 flex-col md:grid md:grid-cols-2">
      <section className="flex flex-col justify-between gap-10 bg-brand-wine px-6 py-10 text-brand-cream sm:px-10 md:py-16">
        <Link
          href="/"
          className="font-display text-2xl leading-none focus-visible:outline-brand-pink"
        >
          Margret Ayala
        </Link>

        <div className="max-w-md">
          <p className="text-xs font-semibold tracking-[0.22em] text-brand-pink uppercase">
            Solo para el equipo
          </p>
          <p className="mt-5 font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[0.95] text-balance">
            Viste la mujer que eres
          </p>
          <p className="mt-5 text-sm leading-relaxed text-brand-cream/80">
            Pedidos, clientes y confección en un mismo lugar, con la atención de siempre.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 border-b border-brand-cream/40 pb-1 text-xs font-semibold tracking-[0.16em] uppercase hover:border-brand-pink focus-visible:outline-brand-pink"
        >
          <span aria-hidden="true">←</span> Volver al sitio
        </Link>
      </section>

      <section
        aria-labelledby="acceso-titulo"
        className="flex items-center justify-center bg-brand-cream px-4 py-12 sm:px-8 md:py-16"
      >
        <div className="w-full max-w-sm">
          <p className="text-xs font-semibold tracking-[0.22em] text-brand-raspberry uppercase">
            Cuenta interna
          </p>
          <h1
            id="acceso-titulo"
            className="mt-3 font-display text-4xl leading-tight text-brand-wine"
          >
            Acceso del equipo
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-brand-wine/80">
            Entra para gestionar pedidos. Los clientes no necesitan iniciar sesión para cotizar.
          </p>

          <div className="mt-8 border-t-2 border-brand-wine bg-white p-6 shadow-sm sm:p-8">
            <LoginForm />
          </div>
        </div>
      </section>
    </main>
  );
}
