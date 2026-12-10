"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { secondaryButton } from "./styles";

const sections = [
  { id: "comprobantes", label: "Pagos" },
  { id: "fecha-de-entrega", label: "Entrega" },
  { id: "datos-del-pedido", label: "Datos del pedido" },
] as const;

type SectionId = (typeof sections)[number]["id"];

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readSection(): SectionId | null {
  const id = window.location.hash.slice(1);
  if (id.startsWith("anticipo-")) return "comprobantes";
  return sections.find((section) => section.id === id)?.id ?? null;
}

export function OrderWorkspace({ panels }: { panels: Record<SectionId, ReactNode> }) {
  const selected = useSyncExternalStore(subscribe, readSection, () => null);

  return (
    <div className="grid min-w-0 gap-3">
      <nav aria-label="Ver una sección del pedido" className="flex flex-wrap gap-2">
        {sections.map(({ id, label }) => (
          <a key={id} href={`#${id}`} aria-controls={id} aria-current={selected === id ? "location" : undefined}
            className={`${secondaryButton} ${selected === id ? "bg-brand-pink/35 underline underline-offset-4" : ""}`}>
            {label}
          </a>
        ))}
      </nav>
      {sections.map(({ id, label }) => (
        <section key={id} id={id} aria-label={label} hidden={selected !== id} className="min-w-0 scroll-mt-28">
          {panels[id]}
        </section>
      ))}
    </div>
  );
}
