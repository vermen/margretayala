import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { beforeAll, describe, expect, it } from "vitest";
import { MAX_EVIDENCE_BYTES } from "../domain/advance-report.js";
import { normalizeEvidence } from "./normalize-evidence.js";

describe("normalización de comprobantes", () => {
  let pdf: Buffer;
  const photo = () => sharp({ create: { width: 48, height: 32, channels: 3, background: "#eee" } });

  beforeAll(async () => {
    const document = await PDFDocument.create();
    document.addPage();
    pdf = Buffer.from(await document.save());
  });

  it("conserva un PDF válido dentro del límite", async () => {
    const evidence = await normalizeEvidence(pdf);
    expect(evidence.mediaType).toBe("application/pdf");
    expect(evidence.content.equals(pdf)).toBe(true);
  });

  it("rechaza un encabezado PDF falso y un PDF incompleto", async () => {
    await expect(normalizeEvidence(Buffer.from("%PDF-1.7\nnot a document\n%%EOF"))).rejects.toThrow();
    await expect(normalizeEvidence(pdf.subarray(0, -10))).rejects.toThrow();
  });

  it("rechaza PDFs que superan 4 MiB", async () => {
    const oversized = Buffer.alloc(MAX_EVIDENCE_BYTES + 1, 32);
    pdf.copy(oversized);
    await expect(normalizeEvidence(oversized)).rejects.toThrow("PDF too large");
  });

  it("conserva PNG y convierte fotos WebP a JPEG", async () => {
    const png = await normalizeEvidence(await photo().png().toBuffer());
    const jpeg = await normalizeEvidence(await photo().webp().toBuffer());
    expect(png.mediaType).toBe("image/png");
    expect(jpeg.mediaType).toBe("image/jpeg");
    expect((await sharp(jpeg.content).metadata()).format).toBe("jpeg");
  });

  it("decodifica y reencuadra un JPEG según su orientación", async () => {
    const input = await photo().withMetadata({ orientation: 6 }).jpeg().toBuffer();
    const result = await normalizeEvidence(input);
    expect(await sharp(result.content).metadata()).toMatchObject({ format: "jpeg", width: 32, height: 48 });
  });

  it("rechaza imágenes truncadas y archivos de otros formatos", async () => {
    const png = await photo().png().toBuffer();
    await expect(normalizeEvidence(png.subarray(0, 24))).rejects.toThrow();
    await expect(normalizeEvidence(Buffer.from("<svg></svg>"))).rejects.toThrow("Unsupported evidence format");
  });
});
