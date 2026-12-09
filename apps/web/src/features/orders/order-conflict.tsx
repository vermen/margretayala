"use client";

import { useState } from "react";
import { loadCurrentOrderAction } from "./actions";
import { OrderDetail } from "./order-detail";
import { OrderDeliveryDates } from "./order-delivery-dates";
import { orderHeading, orderNotice, secondaryButton } from "./styles";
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
    <section className={`${orderNotice} grid min-w-0 gap-4 sm:p-6`} aria-labelledby="order-conflict">
      <div role="alert">
        <h2 id="order-conflict" className={orderHeading}>Conflicto de edición</h2>
        <p className="mt-2 leading-relaxed">{message}</p>
      </div>
      {current ? (
        <div role="region" aria-label="Versión actual del pedido" className="grid gap-3">
          <p className="justify-self-start rounded-sm bg-white px-3 py-2 font-semibold tabular-nums">Versión actual: {current.version}</p>
          <p className="text-sm">Puedes revisar estos datos antes de decidir si reemplazas tu borrador.</p>
          <OrderDeliveryDates dates={current} />
          <OrderDetail order={current} />
          <button type="button" className={`${secondaryButton} justify-self-start`} onClick={() => onReplace(current)}>
            Reemplazar mi borrador con esta versión
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={`${secondaryButton} justify-self-start bg-white`}
          disabled={loading}
          onClick={loadCurrent}
        >
          {loading ? "Cargando versión actual…" : "Cargar versión actual"}
        </button>
      )}
      {error && <p role="alert" className="font-semibold">{error}</p>}
    </section>
  );
}
