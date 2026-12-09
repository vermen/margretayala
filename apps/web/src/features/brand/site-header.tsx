import Link from "next/link";

const NAV_ITEMS = [
  { href: "/#inicio", label: "Inicio" },
  { href: "/#contacto", label: "Contacto" },
];

// Cabecera pública: el nombre va como texto porque el logotipo no cabe con su área de seguridad.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-brand-wine/15 bg-brand-pink">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
        <Link
          href="/"
          className="font-display text-lg leading-none text-brand-wine sm:text-2xl"
        >
          Margret Ayala
        </Link>

        <nav aria-label="Sitio">
          <ul className="flex items-center gap-4 text-[0.7rem] font-semibold tracking-[0.14em] text-brand-wine uppercase sm:gap-8 sm:text-sm sm:tracking-[0.16em]">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="border-b border-transparent pb-1 transition-colors hover:border-brand-wine"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
