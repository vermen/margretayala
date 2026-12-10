import Link from "next/link";
import type { ReactNode } from "react";
import { ordersPath } from "./order-paths";
import { orderLabel, secondaryButton } from "./styles";

export function OrderPageHeading({
  title,
  description,
  children,
  showBackLink = true,
  backHref = ordersPath,
}: {
  title: string;
  description: string;
  children?: ReactNode;
  showBackLink?: boolean;
  backHref?: string;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-brand-wine/20 pb-5">
      <div className="min-w-0">
        <p className={`${orderLabel} text-brand-raspberry`}>Panel del equipo</p>
        <h1 className="mt-2 font-display text-4xl leading-tight wrap-anywhere sm:text-5xl">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-brand-wine/85">{description}</p>
      </div>
      {(showBackLink || children) && (
        <div className="flex flex-wrap gap-2">
          {showBackLink && <Link href={backHref} className={secondaryButton}>Volver a pedidos</Link>}
          {children}
        </div>
      )}
    </header>
  );
}
