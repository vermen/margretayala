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
      <header className="sticky top-0 z-30 border-b border-brand-wine/15 bg-white">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <Link
              href="/operacion"
              className="flex items-baseline gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-wine"
            >
              <span className="font-display text-xl leading-none text-brand-wine sm:text-2xl">
                Margret Ayala
              </span>
              <span className="hidden text-[0.65rem] font-semibold tracking-[0.18em] text-brand-raspberry uppercase sm:inline">
                Panel
              </span>
            </Link>

            <span aria-hidden="true" className="hidden h-5 w-px bg-brand-wine/20 sm:block" />

            <nav aria-label="Panel">
              <Link
                href="/operacion/pedidos"
                aria-current="page"
                className="border-b-2 border-brand-wine pb-0.5 text-sm font-semibold text-brand-wine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-wine"
              >
                Pedidos
              </Link>
            </nav>
          </div>

          <div className="flex w-full min-w-0 items-center justify-end gap-3 sm:w-auto">
            <span
              title={account.email}
              className="hidden max-w-[16rem] truncate text-sm text-brand-wine/70 md:inline"
            >
              {account.email}
            </span>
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

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
