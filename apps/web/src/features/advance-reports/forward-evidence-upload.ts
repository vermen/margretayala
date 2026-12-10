import { callApi } from "@/lib/api";
import { MAX_PHOTO_BYTES, MAX_PHOTO_MIB } from "./upload-limits";

const MAX_MULTIPART_BYTES = MAX_PHOTO_BYTES + 64 * 1024;
const TOO_LARGE_MESSAGE = `La foto no puede superar ${MAX_PHOTO_MIB} MiB y el PDF no puede superar 4 MiB. Elige otro archivo.`;
const UNAVAILABLE_MESSAGE = "No pudimos completar el envío. Tus datos siguen en el formulario; inténtalo de nuevo.";

export function evidenceUploadError(status: number, message: string, headers: HeadersInit) {
  return Response.json({ message }, { status, headers });
}

export async function forwardEvidenceUpload(
  request: Request,
  apiPath: string,
  responseHeaders: HeadersInit,
  upstreamHeaders: Record<string, string> = {},
) {
  const contentType = request.headers.get("content-type");
  if (!request.body || !contentType || !/^multipart\/form-data\s*;/i.test(contentType)) {
    return evidenceUploadError(400, "Adjunta una foto o un PDF para enviar el comprobante.", responseHeaders);
  }
  if (Number(request.headers.get("content-length")) > MAX_MULTIPART_BYTES) {
    return evidenceUploadError(413, TOO_LARGE_MESSAGE, responseHeaders);
  }

  let bytes = 0;
  let tooLarge = false;
  const body = request.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      bytes += chunk.byteLength;
      if (bytes > MAX_MULTIPART_BYTES) {
        tooLarge = true;
        controller.error(new Error("Multipart size limit"));
        return;
      }
      controller.enqueue(chunk);
    },
  }));

  try {
    const options: RequestInit & { duplex: "half" } = {
      method: "POST", body, duplex: "half", cache: "no-store", redirect: "error",
      headers: { ...upstreamHeaders, "Content-Type": contentType },
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(120_000)]),
    };
    const upstream = await callApi(apiPath, options);
    if (upstream.ok) return Response.json({ received: true }, { headers: responseHeaders });
    if (upstream.status === 413 || tooLarge) return evidenceUploadError(413, TOO_LARGE_MESSAGE, responseHeaders);
    if (upstream.status >= 500) return evidenceUploadError(503, UNAVAILABLE_MESSAGE, responseHeaders);
    const { message } = await upstream.json().catch(() => ({})) as { message?: unknown };
    return evidenceUploadError(
      upstream.status,
      typeof message === "string" ? message : "No pudimos recibir el comprobante. Revisa los datos e inténtalo de nuevo.",
      responseHeaders,
    );
  } catch {
    return tooLarge
      ? evidenceUploadError(413, TOO_LARGE_MESSAGE, responseHeaders)
      : evidenceUploadError(503, UNAVAILABLE_MESSAGE, responseHeaders);
  }
}
