import Link from "next/link";

const NAV_ITEMS = [
  { key: "inicio", href: "/#inicio", label: "Inicio" },
  { key: "nosotros", href: "/nosotros", label: "Nosotros" },
  { key: "cotizar", href: "/cotizar", label: "Cotizar" },
  { key: "contacto", href: "/#contacto", label: "Contacto" },
] as const;

type SiteSection = (typeof NAV_ITEMS)[number]["key"];

interface SiteHeaderProps {
  current?: SiteSection;
}

// Cabecera pública: el nombre va como texto porque el logotipo no cabe con su área de seguridad.
export function SiteHeader({ current }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-brand-wine/15 bg-brand-pink">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3 sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-4">
        <Link
          href="/"
          className="editorial-type text-lg leading-none text-brand-wine sm:text-2xl"
        >
          Margret Ayala
        </Link>

        <nav aria-label="Sitio" className="w-full sm:w-auto">
          <ul className="flex items-center justify-center gap-4 text-[0.7rem] font-semibold tracking-[0.14em] text-brand-wine uppercase sm:justify-start sm:gap-8 sm:text-sm sm:tracking-[0.16em]">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={current === item.key ? "page" : undefined}
                  className={`border-b pb-1 transition-colors ${
                    current === item.key
                      ? "border-brand-wine"
                      : "border-transparent hover:border-brand-wine"
                  }`}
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
