import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/features/auth/actions";
import { getSessionAccount } from "@/features/auth/session";

// La sesión se valida en cada petición: el panel nunca se sirve sin credenciales.
export const instant = false;

export default async function PanelLayout({ children }: LayoutProps<"/operacion">) {
  const account = await getSessionAccount();
  if (!account) {
    redirect("/operacion/acceso");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-brand-cream">
      <header className="border-b border-brand-wine/15 bg-white">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link
              href="/operacion"
              className="font-display text-xl leading-none text-brand-wine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-wine"
            >
              Margret Ayala
            </Link>
            <nav aria-label="Panel">
              <Link
                href="/operacion/pedidos"
                aria-current="page"
                className="border-b-2 border-brand-wine pb-0.5 text-sm font-semibold text-brand-wine"
              >
                Pedidos
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-brand-wine/70 sm:inline">{account.email}</span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-sm border border-brand-wine px-3 py-1.5 text-sm font-medium text-brand-wine transition-colors hover:bg-brand-wine hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-wine"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
