import { open, type FileHandle } from "node:fs/promises";

const MAX_QR_BYTES = 4 * 1024 * 1024;
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export function readNequiSettings() {
  const holder = process.env.NEQUI_ACCOUNT_HOLDER?.trim();
  const paymentKey = process.env.NEQUI_PAYMENT_KEY?.trim();
  if (!holder || !paymentKey) return null;
  return { holder, paymentKey, qrPath: process.env.NEQUI_QR_PATH?.trim() || null };
}

export function hasNequiQr(path: string | null) {
  return withNequiQr(path, async () => true);
}

export function readNequiQr(path: string | null) {
  return withNequiQr(path, async (file, mediaType, size) => {
    const content = new Uint8Array(size);
    const { bytesRead } = await file.read(content, 0, size, 0);
    return bytesRead === size ? { content, mediaType } : null;
  });
}

async function withNequiQr<T>(
  path: string | null,
  read: (file: FileHandle, mediaType: "image/png" | "image/jpeg", size: number) => Promise<T>,
): Promise<T | null> {
  if (!path) return null;
  try {
    const file = await open(path, "r");
    try {
      const stats = await file.stat();
      const { size } = stats;
      if (!stats.isFile() || size < PNG_SIGNATURE.length || size > MAX_QR_BYTES) return null;
      const signature = Buffer.alloc(PNG_SIGNATURE.length);
      if ((await file.read(signature, 0, signature.length, 0)).bytesRead !== signature.length) return null;
      if (signature.equals(PNG_SIGNATURE)) return await read(file, "image/png", size);
      if (signature[0] === 255 && signature[1] === 216 && signature[2] === 255) return await read(file, "image/jpeg", size);
      return null;
    } finally {
      await file.close();
    }
  } catch {
    return null;
  }
}
