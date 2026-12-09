"use client";

import { useState } from "react";
import { loadCurrentOrderAction } from "./actions";
import { OrderDetail } from "./order-detail";
import { orderCard, secondaryButton } from "./styles";
import type { Order } from "./types";

interface OrderConflictProps {
  orderId: string;
  message: string | null;
  onReplace: (order: Order) => void;
}

export function OrderConflict({ orderId, message, onReplace }: OrderConflictProps) {
  const [current, setCurrent] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadCurrent() {
    setLoading(true);
    setError(null);
    try {
      const result = await loadCurrentOrderAction(orderId);
      if (result.order) setCurrent(result.order);
      else setError(result.message);
    } catch {
      setError("No se pudo consultar la versión actual. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={`${orderCard} grid gap-3 border-l-4 border-l-brand-raspberry`}>
      <p role="alert" className="text-sm font-semibold">{message}</p>
      {current ? (
        <div role="region" aria-label="Versión actual del pedido" className="grid gap-3">
          <h2 className="font-display text-2xl">Versión actual: {current.version}</h2>
          <p className="text-sm">Puedes revisar estos datos antes de decidir si reemplazas tu borrador.</p>
          <OrderDetail order={current} />
          <button type="button" className={`${secondaryButton} justify-self-start`} onClick={() => onReplace(current)}>
            Reemplazar mi borrador con esta versión
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={`${secondaryButton} justify-self-start disabled:opacity-60`}
          disabled={loading}
          onClick={loadCurrent}
        >
          {loading ? "Cargando versión actual…" : "Cargar versión actual"}
        </button>
      )}
      {error && <p role="alert" className="text-sm">{error}</p>}
    </section>
  );
}
