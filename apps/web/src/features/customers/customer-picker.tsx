"use client";

import Link from "next/link";
import { useState } from "react";
import { orderNotice, secondaryButton } from "@/features/orders/styles";
import type { StaffResult } from "@/lib/staff-api";
import { lookupCustomer } from "./actions";
import type { Customer } from "./types";

export type ProfileChoice = Customer | "new" | null;

interface CustomerPickerProps {
  whatsapp: string;
  choice: ProfileChoice;
  onChoice: (choice: ProfileChoice) => void;
}

export function CustomerPicker({ whatsapp, choice, onChoice }: CustomerPickerProps) {
  const [search, setSearch] = useState<{ whatsapp: string; result: StaffResult<Customer> }>();
  const [pending, setPending] = useState(false);
  const current = search?.whatsapp === whatsapp ? search.result : undefined;

  async function find() {
    setPending(true);
    onChoice(null);
    try {
      setSearch({ whatsapp, result: await lookupCustomer(whatsapp) });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-2">
      <input type="hidden" name="customerChoice" value={choice === "new" ? choice : choice?.id ?? ""} />
      <button type="button" className={`${secondaryButton} justify-self-start`} onClick={find} disabled={pending || !whatsapp.trim()}>
        {pending ? "Buscando…" : "Buscar ficha por WhatsApp"}
      </button>
      {current?.status === "ok" && (
        <div className="grid gap-2">
          <p className="text-sm">Ficha encontrada: <Link className="font-semibold underline" href={`/operacion/clientes/${current.data.id}`} target="_blank" rel="noopener noreferrer">{current.data.name}</Link>.</p>
          <button type="button" className={`${secondaryButton} justify-self-start`} disabled={!!choice} onClick={() => onChoice(current.data)}>
            {choice ? "Ficha confirmada" : "Confirmar ficha de este cliente"}
          </button>
        </div>
      )}
      {current?.status === "not-found" && (
        <div className="grid gap-2">
          <p className="text-sm">No existe una ficha para este WhatsApp.</p>
          <button type="button" className={`${secondaryButton} justify-self-start`} disabled={!!choice} onClick={() => onChoice("new")}>
            {choice ? "Alta de ficha confirmada" : "Crear ficha al guardar"}
          </button>
        </div>
      )}
      {current && current.status !== "ok" && current.status !== "not-found" && (
        <p role="alert" className={orderNotice}>{current.message}</p>
      )}
      {choice && <button type="button" className="justify-self-start text-sm underline" onClick={() => onChoice(null)}>Quitar selección de ficha</button>}
    </div>
  );
}
