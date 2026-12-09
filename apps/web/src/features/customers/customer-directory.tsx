"use client";

import Link from "next/link";
import { useActionState } from "react";
import { orderCard, orderField, primaryButton } from "@/features/orders/styles";
import type { StaffResult } from "@/lib/staff-api";
import { lookupCustomer } from "./actions";
import type { Customer } from "./types";

export function CustomerDirectory() {
  const [result, search, pending] = useActionState(
    (_: StaffResult<Customer> | null, formData: FormData) => lookupCustomer(String(formData.get("whatsapp") ?? "")),
    null,
  );
  return (
    <div className={`${orderCard} grid gap-4`}>
      <form action={search} className="grid gap-3">
        <label className="grid gap-1 text-sm font-semibold">
          WhatsApp de la clienta
          <input name="whatsapp" type="tel" maxLength={50} required className={orderField} />
        </label>
        <button type="submit" className={`${primaryButton} justify-self-start`} disabled={pending}>{pending ? "Buscando…" : "Buscar ficha"}</button>
      </form>
      {result?.status === "ok" && (
        <Link href={`/operacion/clientas/${result.data.id}`} className="font-semibold underline">{result.data.name} · {result.data.whatsapp}</Link>
      )}
      {result && result.status !== "ok" && <p role="status">{result.status === "not-found" ? "No hay una ficha para este WhatsApp." : result.message}</p>}
    </div>
  );
}
