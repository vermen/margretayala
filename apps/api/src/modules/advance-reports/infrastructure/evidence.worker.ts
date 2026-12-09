import { parentPort, workerData } from "node:worker_threads";
import { normalizeEvidence } from "./normalize-evidence.js";

void normalizeEvidence(Buffer.from(workerData as Uint8Array)).then(
  (evidence) => parentPort?.postMessage(evidence),
  () => parentPort?.postMessage(null),
);
