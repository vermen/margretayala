"use client";

import Image from "next/image";
import { useEffect, useId, useState, type ChangeEvent } from "react";
import { secondaryButton } from "@/features/orders/styles";

const ACCEPTED_FILES = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif,application/pdf,.pdf";
const UPLOAD_LABEL = "Elegir foto o PDF";

interface Props {
  file: File | null;
  onSelect: (file: File) => void;
  needsReselection?: boolean;
  error?: string;
}

export function EvidencePicker({ file, onSelect, needsReselection, error }: Props) {
  const id = useId();
  const cameraId = `${id}-camera`;
  const galleryId = `${id}-gallery`;
  const helpId = `${id}-help`;

  function select(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.currentTarget.files?.[0];
    if (chosen) onSelect(chosen);
    event.currentTarget.value = "";
  }

  return (
    <div className="grid min-w-0 gap-2">
      <p className="text-sm font-semibold">Comprobante</p>
      <p id={helpId} className="text-sm">Adjunta una foto (hasta 16 MiB antes de reducirla) o un PDF de hasta 4 MiB.</p>
      {needsReselection && !file && <p className="text-sm font-semibold">Vuelve a elegir el archivo. El navegador no lo conservó; los datos del pago siguen en el formulario.</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid">
          <input id={cameraId} type="file" accept="image/*" capture="environment" className="peer sr-only" onChange={select} aria-describedby={helpId} />
          <label className={`${secondaryButton} cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2`} htmlFor={cameraId}>Tomar foto</label>
        </div>
        <div className="grid">
          <input id={galleryId} type="file" accept={ACCEPTED_FILES} className="peer sr-only" onChange={select} aria-describedby={helpId} />
          <label className={`${secondaryButton} cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2`} htmlFor={galleryId}>
            {file ? "Reemplazar archivo" : UPLOAD_LABEL}
          </label>
        </div>
      </div>
      {error && <p className="text-sm font-semibold" role="alert">{error}</p>}
      {file && <EvidencePreview file={file} />}
    </div>
  );
}

interface Preview {
  url: string;
  type: "photo" | "pdf";
}

function EvidencePreview({ file }: { file: File }) {
  const [result, setResult] = useState<{ file: File; preview: Preview | null } | null>(null);
  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    function createUrl(blob: Blob) {
      if (!active) throw new Error("Preview was replaced");
      const url = URL.createObjectURL(blob);
      urls.push(url);
      return url;
    }
    void preparePreview(file, createUrl).then(
      (preview) => { if (active) setResult({ file, preview }); },
      () => { if (active) setResult({ file, preview: null }); },
    );
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [file]);

  const preview = result?.file === file ? result.preview : undefined;
  return (
    <figure className="grid min-w-0 justify-items-start gap-2 rounded-sm bg-brand-cream/40 p-3">
      <figcaption className="w-full wrap-anywhere text-sm">
        <strong>Archivo elegido:</strong> {file.name}
        <span className="block">{formatFileSize(file.size)}</span>
      </figcaption>
      {preview?.type === "photo" && (
        <Image
          src={preview.url} unoptimized alt="Vista previa del comprobante que vas a enviar"
          width={480} height={320} className="max-h-64 w-auto max-w-full rounded-sm object-contain"
        />
      )}
      {preview?.type === "pdf" && (
        <a href={preview.url} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
          Abrir PDF para revisar
        </a>
      )}
      {preview === undefined && <p role="status" className="text-sm">Preparando vista previa…</p>}
      {preview === null && <p className="text-sm">No pudimos mostrar la vista previa. Revisa el archivo original en tu dispositivo o reemplázalo.</p>}
    </figure>
  );
}

async function preparePreview(file: File, createUrl: (blob: Blob) => string): Promise<Preview> {
  const header = await file.slice(0, 32).text();
  if (header.startsWith("%PDF-")) return { url: createUrl(file.slice(0, file.size, "application/pdf")), type: "pdf" };

  const url = createUrl(file);
  const image = new window.Image();
  image.src = url;
  try {
    await image.decode();
    return { url, type: "photo" };
  } catch {
    if (header.slice(4, 8) !== "ftyp") throw new Error("Preview is not an image");
    const { isHeic, heicTo } = await import("heic-to");
    if (!(await isHeic(file))) throw new Error("Unsupported preview");
    const jpeg = await heicTo({ blob: file, type: "image/jpeg", quality: 0.65 });
    return { url: createUrl(jpeg), type: "photo" };
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KiB`;
  return `${new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 }).format(bytes / (1024 * 1024))} MiB`;
}
