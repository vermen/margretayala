import { join } from "node:path";
import { Worker } from "node:worker_threads";
import { OrderValidationError } from "../../orders/domain/order-validation-error.js";
import { MAX_UPLOAD_BYTES, type AdvanceEvidence } from "../domain/advance-report.js";

const MAX_CONCURRENT_JOBS = 2;
const PROCESSING_TIMEOUT_MS = 20_000;
let activeJobs = 0;

export class EvidenceProcessingBusyError extends Error {}

export async function processEvidence(file: Buffer): Promise<AdvanceEvidence> {
  if (file.length > MAX_UPLOAD_BYTES) throw new OrderValidationError("El archivo original no puede superar 16 MiB.");
  if (activeJobs >= MAX_CONCURRENT_JOBS) throw new EvidenceProcessingBusyError();
  activeJobs += 1;
  try {
    return await runWorker(file);
  } finally {
    activeJobs -= 1;
  }
}

async function runWorker(file: Buffer): Promise<AdvanceEvidence> {
  // Procesa archivos no confiables fuera del hilo de la API, con tiempo y concurrencia acotados.
  const worker = new Worker(join(__dirname, "evidence.worker.js"), {
    workerData: file,
    resourceLimits: { maxOldGenerationSizeMb: 96 },
    stdout: true,
    stderr: true,
  });
  worker.stdout.resume();
  worker.stderr.resume();

  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await new Promise<{ mediaType: AdvanceEvidence["mediaType"]; content: Uint8Array } | null>((resolve) => {
      timeout = setTimeout(() => resolve(null), PROCESSING_TIMEOUT_MS);
      worker.once("message", resolve);
      worker.once("error", () => resolve(null));
      worker.once("exit", () => resolve(null));
    });
    if (result) return { mediaType: result.mediaType, content: Buffer.from(result.content) };
    throw new OrderValidationError("No pudimos leer el archivo. Elige otra foto o un PDF válido de hasta 4 MiB.");
  } finally {
    clearTimeout(timeout);
    await worker.terminate();
  }
}
