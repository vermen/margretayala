"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PanelNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Panel del equipo">
      <Link href="/operacion/pedidos" aria-current={pathname === "/operacion/pedidos" ? "page" : undefined}
        className="border-b-2 border-brand-wine pb-0.5 text-sm font-semibold text-brand-wine focus-visible:outline-2 focus-visible:outline-offset-4">
        Pedidos
      </Link>
    </nav>
  );
}
