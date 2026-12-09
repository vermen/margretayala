"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/operacion/pedidos", label: "Pedidos" },
  { href: "/operacion/solicitudes", label: "Solicitudes" },
  { href: "/operacion/cotizaciones", label: "Cotizaciones" },
  { href: "/operacion/clientes", label: "Clientes" },
];

export function PanelNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Panel" className="flex flex-wrap gap-x-3 gap-y-2">
      {links.map(({ href, label }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : isActive ? "true" : undefined}
            className={`border-b-2 pb-0.5 text-sm font-semibold text-brand-wine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-wine ${isActive ? "border-brand-wine" : "border-transparent hover:border-brand-wine/50"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
