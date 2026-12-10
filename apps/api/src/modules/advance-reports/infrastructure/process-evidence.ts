import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { OrderValidationError } from "../../orders/domain/order-validation-error.js";
import { MAX_UPLOAD_BYTES, type AdvanceEvidence } from "../domain/advance-report.js";

const MAX_CONCURRENT_JOBS = 2;
const PROCESSING_TIMEOUT_MS = 20_000;
let activeJobs = 0;

export class EvidenceProcessingBusyError extends Error {}
export class EvidenceProcessingUnavailableError extends Error {}

type WorkerResult = { mediaType: AdvanceEvidence["mediaType"]; content: Uint8Array } | null;

if (!isMainThread && workerData instanceof Uint8Array) {
  await processWorkerFile(workerData);
}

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
  let worker: Worker | undefined;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let result: WorkerResult;
  try {
    // Vercel ya empaqueta este módulo; no dependemos de un archivo de trabajo separado.
    const thread = new Worker(new URL(import.meta.url), {
      workerData: file,
      execArgv: [],
      resourceLimits: { maxOldGenerationSizeMb: 96 },
      stdout: true,
      stderr: true,
    });
    worker = thread;
    thread.stdout.resume();
    thread.stderr.resume();
    result = await new Promise<WorkerResult>((resolve, reject) => {
      timeout = setTimeout(() => reject(new WorkerFailure("WORKER_TIMEOUT")), PROCESSING_TIMEOUT_MS);
      thread.once("message", resolve);
      thread.once("error", reject);
      thread.once("exit", () => reject(new WorkerFailure("WORKER_EXIT")));
    });
  } catch (error) {
    console.warn(`[evidence] Procesamiento no disponible (${getFailureCode(error)}).`);
    throw new EvidenceProcessingUnavailableError();
  } finally {
    clearTimeout(timeout);
    await worker?.terminate().catch(() => undefined);
  }
  if (!result) throw new OrderValidationError("No pudimos leer el archivo. Elige otra foto o un PDF válido de hasta 4 MiB.");
  return { mediaType: result.mediaType, content: Buffer.from(result.content) };
}

async function processWorkerFile(file: Uint8Array) {
  const { normalizeEvidence } = await import("./normalize-evidence.js");
  const evidence = await normalizeEvidence(Buffer.from(file)).catch(() => null);
  parentPort?.postMessage(evidence);
}

class WorkerFailure extends Error {
  constructor(readonly code: string) { super(code); }
}

function getFailureCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error && typeof error.code === "string" && /^[A-Z0-9_]+$/.test(error.code)) {
    return error.code;
  }
  return "WORKER_UNAVAILABLE";
}
