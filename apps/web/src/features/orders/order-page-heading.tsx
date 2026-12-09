import type { ReactNode } from "react";
import { orderLabel } from "./styles";

export function OrderPageHeading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-brand-wine/20 pb-5">
      <div className="min-w-0">
        <p className={`${orderLabel} text-brand-raspberry`}>Panel operativo</p>
        <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-brand-wine/85">{description}</p>
      </div>
      {children}
    </header>
  );
}
