"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { orderCard, orderField, orderHeading, secondaryButton } from "@/features/orders/styles";

interface Props {
  holder: string;
  paymentKey: string;
  qrUrl: string | null;
}

export function NequiInstructions({ holder, paymentKey, qrUrl }: Props) {
  const headingId = useId();
  const keyField = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState("");

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(paymentKey);
      setNotice("Número o llave copiados.");
    } catch {
      keyField.current?.focus();
      keyField.current?.select();
      setNotice("No pudimos copiar automáticamente. Mantén pulsado el número o la llave y elige Copiar.");
    }
  }

  return (
    <section aria-labelledby={headingId} className={`${orderCard} grid min-w-0 gap-3`}>
      <h2 id={headingId} className={orderHeading}>Cómo pagar con Nequi</h2>
      <p className="text-sm">Haz el pago desde tu app de Nequi. Antes de enviarlo, verifica el titular.</p>
      <p className="wrap-anywhere text-sm"><strong>Titular:</strong> {holder}</p>
      <label className="grid min-w-0 gap-1 text-sm font-semibold">
        Número o llave Nequi
        <input ref={keyField} className={`${orderField} font-normal`} value={paymentKey} readOnly />
      </label>
      <button type="button" className={`${secondaryButton} justify-self-start`} onClick={copyKey}>Copiar número o llave</button>
      <p role="status" className="text-sm empty:hidden">{notice}</p>
      {qrUrl && (
        <div className="grid justify-items-start gap-2">
          <Image src={qrUrl} unoptimized alt="QR oficial de Nequi para el pago" width={208} height={208} className="h-auto max-w-full" />
          <a href={qrUrl} download className={secondaryButton}>Guardar QR</a>
        </div>
      )}
    </section>
  );
}
