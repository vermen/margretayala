"use client";

import { useEffect, useId, useRef, useState } from "react";
import { orderHeading, primaryButton, secondaryButton } from "@/features/orders/styles";

const MAX_PHOTO_EDGE = 1920;

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

function cameraError(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return "No se permitió el acceso a la cámara. Revisa los permisos del navegador o elige un archivo.";
  if (name === "NotFoundError") return "No encontramos una cámara. Puedes elegir una foto o un PDF.";
  return "No pudimos abrir la cámara. Comprueba que esté disponible o elige un archivo.";
}

function captureFrame(video: HTMLVideoElement): Promise<Blob | null> {
  const { videoWidth: width, videoHeight: height } = video;
  if (!width || !height) return Promise.resolve(null);
  const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) return Promise.resolve(null);
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
}

export function EvidenceCamera({ onSelect }: { onSelect: (file: File) => void }) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const attempt = useRef(0);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => () => {
    attempt.current++;
    stopStream(streamRef.current);
  }, []);

  function releaseCamera() {
    attempt.current++;
    stopStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }

  async function openCamera() {
    const dialog = dialogRef.current;
    const video = videoRef.current;
    if (!dialog || !video || dialog.open) return;
    const currentAttempt = ++attempt.current;
    setReady(false);
    setCapturing(false);
    setMessage("");
    dialog.showModal();

    if (!navigator.mediaDevices?.getUserMedia) {
      setMessage("La cámara no está disponible en este navegador. Puedes elegir una foto o un PDF.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" } },
      });
      if (attempt.current !== currentAttempt || !dialog.open) {
        stopStream(stream);
        return;
      }
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      if (attempt.current === currentAttempt && dialog.open) setReady(true);
    } catch (error) {
      if (attempt.current !== currentAttempt || !dialog.open) return;
      releaseCamera();
      setMessage(cameraError(error));
    }
  }

  async function takePhoto() {
    const video = videoRef.current;
    if (!video || !ready || capturing) return;
    const currentAttempt = attempt.current;
    setCapturing(true);
    setMessage("");
    try {
      const photo = await captureFrame(video);
      if (attempt.current !== currentAttempt || !dialogRef.current?.open) return;
      if (!photo?.size) {
        setMessage("No pudimos tomar la foto. Inténtalo de nuevo o elige un archivo.");
        return;
      }
      releaseCamera();
      dialogRef.current.close();
      onSelect(new File([photo], "comprobante.jpg", { type: photo.type }));
    } catch {
      if (attempt.current === currentAttempt) setMessage("No pudimos tomar la foto. Inténtalo de nuevo o elige un archivo.");
    } finally {
      if (attempt.current === currentAttempt) setCapturing(false);
    }
  }

  return (
    <>
      <button type="button" className={secondaryButton} aria-haspopup="dialog" onClick={openCamera}>Tomar foto</button>
      <dialog ref={dialogRef} aria-labelledby={titleId} onClose={() => {
        if (!dialogRef.current?.open) releaseCamera();
      }}
        className="m-auto w-11/12 max-w-xl rounded-sm border border-brand-wine/20 bg-white p-4 text-brand-wine backdrop:bg-black/50">
        <div className="grid gap-3">
          <h3 id={titleId} className={orderHeading}>Cámara del comprobante</h3>
          <video ref={videoRef} muted playsInline aria-label="Vista de la cámara" hidden={!ready}
            className="max-h-[50vh] w-full rounded-sm bg-black object-contain" />
          {!ready && !message && <p role="status">Permite el acceso a la cámara si el navegador te lo solicita.</p>}
          {message && <p role="alert" className="text-sm">{message}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondaryButton} onClick={() => {
              releaseCamera();
              dialogRef.current?.close();
            }}>Cerrar cámara</button>
            <button type="button" className={primaryButton} disabled={!ready || capturing} onClick={takePhoto}>
              {capturing ? "Capturando…" : "Usar esta foto"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
