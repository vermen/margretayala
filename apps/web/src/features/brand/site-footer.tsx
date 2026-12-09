import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-brand-cream/15 bg-brand-wine px-6 py-8 text-sm text-brand-cream/80">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p>Margret Ayala · Confección femenina a medida</p>
        <Link href="/operacion/acceso" className="underline underline-offset-4 hover:text-brand-cream">
          Acceso del equipo
        </Link>
      </div>
    </footer>
  );
}
