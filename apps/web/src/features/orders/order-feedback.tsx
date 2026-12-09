import type { ReactNode } from "react";
import { orderCard, orderHeading } from "./styles";

export function OrderLoading({ children }: { children: ReactNode }) {
  return (
    <p role="status" className={`${orderCard} flex items-center gap-3 text-sm font-medium`}>
      <span
        aria-hidden="true"
        className="size-4 shrink-0 rounded-full border-2 border-brand-wine/25 border-t-brand-wine motion-safe:animate-spin"
      />
      {children}
    </p>
  );
}

export function OrderFeedback({
  title,
  description,
  error = false,
  children,
}: {
  title: string;
  description: string;
  error?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={`${orderCard} grid gap-4 border-l-4 ${error ? "border-l-brand-raspberry" : "border-l-brand-pink"}`}>
      <div role={error ? "alert" : undefined}>
        <h2 className={orderHeading}>{title}</h2>
        <p className="mt-2 text-sm leading-relaxed">{description}</p>
      </div>
      {children}
    </div>
  );
}
