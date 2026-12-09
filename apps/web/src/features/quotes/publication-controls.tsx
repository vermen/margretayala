"use client";

import { useActionState, useState } from "react";
import { orderCard, orderField, orderHeading, orderNotice, primaryButton, secondaryButton } from "@/features/orders/styles";
import { publishQuote, reportQuoteSent, updateQuoteDraft } from "./publication-actions";
import type { Quote } from "./types";

export function PublishForm({ id, revision, replacement }: { id: string; revision: number; replacement: boolean }) {
  return (
    <PublicationAction action={publishQuote.bind(null, id, revision)} label="Publicar y preparar WhatsApp">
      {replacement && <p className="text-sm">Al publicar, el enlace de la versión anterior dejará de mostrar la cotización.</p>}
    </PublicationAction>
  );
}

export function ShareQuote({ id, version, quoteUrl, chatUrl, wasSent, local }: {
  id: string; version: number; quoteUrl: string; chatUrl: string; wasSent: boolean; local: boolean;
}) {
  const [feedback, setFeedback] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(quoteUrl);
      setFeedback("Enlace copiado.");
    } catch {
      setFeedback("Selecciona el enlace y cópialo de forma manual.");
    }
  }

  return (
    <div className="grid min-w-0 gap-3">
      <label className="grid min-w-0 gap-1 text-sm font-semibold">
        Enlace privado
        <input className={orderField} value={quoteUrl} readOnly onFocus={(event) => event.target.select()} />
      </label>
      <div className="flex flex-wrap gap-2">
        <a href={quoteUrl} target="_blank" rel="noopener noreferrer" className={secondaryButton}>Ver enlace como cliente</a>
        <button type="button" className={secondaryButton} onClick={copy}>Copiar enlace</button>
        {!local && <a href={chatUrl} target="_blank" rel="noopener noreferrer" className={primaryButton}>Abrir WhatsApp</a>}
      </div>
      {feedback && <p role="status" className="text-sm">{feedback}</p>}
      {local
        ? <p className={orderNotice}>Vista local: el enlace solo abre en este equipo. Configura el dominio público para habilitar el envío por WhatsApp.</p>
        : <p className="text-sm">Abre WhatsApp y pulsa Enviar allí. El panel no comprueba la entrega.</p>}
      {!local && !wasSent && (
        <PublicationAction action={reportQuoteSent.bind(null, id, version)} label="Marcar como enviado" />
      )}
    </div>
  );
}

export function EditQuoteDraft({ quote }: { quote: Quote }) {
  const [message, submit, pending] = useActionState(updateQuoteDraft.bind(null, quote.id, quote.revision), "");
  const [draft, setDraft] = useState({ description: quote.description, priceCop: String(quote.priceCop), validUntil: quote.validUntil });
  const inputs = (name: keyof typeof draft) => ({
    name, value: draft[name], required: true, className: orderField,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft({ ...draft, [name]: event.target.value }),
  });
  return (
    <details className={orderCard}>
      <summary className={`${orderHeading} cursor-pointer`}>Editar datos del borrador</summary>
      <form action={submit} className="mt-4 grid gap-3">
        <p className="text-sm">Si ya hay un enlace publicado, seguirá mostrando la versión anterior hasta que publiques este borrador.</p>
        <label className="grid gap-1 text-sm font-semibold">Descripción de la prenda<textarea {...inputs("description")} rows={4} maxLength={800} /></label>
        <label className="grid gap-1 text-sm font-semibold">Precio final en COP<input {...inputs("priceCop")} inputMode="numeric" maxLength={12} /></label>
        <label className="grid gap-1 text-sm font-semibold">Vigente hasta (fecha de Colombia)<input {...inputs("validUntil")} type="date" /></label>
        {message && <p role="alert" className={orderNotice}>{message}</p>}
        <button type="submit" className={`${secondaryButton} justify-self-start`} disabled={pending}>Guardar cambios del borrador</button>
      </form>
    </details>
  );
}

function PublicationAction({ action, label, children }: {
  action: (previous: string) => Promise<string>; label: string; children?: React.ReactNode;
}) {
  const [message, submit, pending] = useActionState(action, "");
  return (
    <form action={submit} className="grid gap-2">
      {children}
      {message && <p role="alert" className={orderNotice}>{message}</p>}
      <button type="submit" className={`${primaryButton} justify-self-start`} disabled={pending}>{pending ? "Guardando…" : label}</button>
    </form>
  );
}
