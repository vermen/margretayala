import { createRequire } from "node:module";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import {
  MAX_EVIDENCE_BYTES,
  MAX_UPLOAD_BYTES,
  type AdvanceEvidence,
} from "../domain/advance-report.js";

const MAX_IMAGE_PIXELS = 50_000_000;
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const HEIF_BRANDS = new Set(["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs", "mif1", "msf1"]);
const require = createRequire(import.meta.url);
type Photo = ReturnType<typeof sharp>;

export async function normalizeEvidence(file: Buffer): Promise<AdvanceEvidence> {
  if (!file.length || file.length > MAX_UPLOAD_BYTES) throw new Error("Invalid upload size");

  if (file.subarray(0, 5).toString("ascii") === "%PDF-") {
    if (file.length > MAX_EVIDENCE_BYTES) throw new Error("PDF too large");
    if (!/%%EOF[ \t\r\n\f]*$/.test(file.subarray(-1024).toString("latin1"))) throw new Error("Incomplete PDF");
    const document = await PDFDocument.load(file, { throwOnInvalidObject: true, updateMetadata: false });
    if (document.getPageCount() < 1) throw new Error("Empty PDF");
    return { mediaType: "application/pdf", content: file };
  }

  const format = detectPhotoFormat(file);
  const image = format === "heif"
    ? await decodeHeif(file)
    : sharp(file, { limitInputPixels: MAX_IMAGE_PIXELS, autoOrient: true });

  if (format === "png") {
    const content = await resizePhoto(image, 2400).png().toBuffer();
    if (content.length <= MAX_EVIDENCE_BYTES) return { mediaType: "image/png", content };
  }
  for (const dimension of [2400, 1800, 1400]) {
    const content = await resizePhoto(image, dimension).flatten({ background: "#ffffff" }).jpeg({ quality: 88 }).toBuffer();
    if (content.length <= MAX_EVIDENCE_BYTES) return { mediaType: "image/jpeg", content };
  }
  throw new Error("Normalized image too large");
}

function resizePhoto(image: Photo, dimension: number) {
  return image.clone().resize(dimension, dimension, { fit: "inside", withoutEnlargement: true });
}

function detectPhotoFormat(file: Buffer): "jpeg" | "png" | "webp" | "heif" {
  if (file[0] === 0xff && file[1] === 0xd8 && file[2] === 0xff) return "jpeg";
  if (file.subarray(0, 8).equals(PNG_SIGNATURE)) return "png";
  if (file.toString("latin1", 0, 4) === "RIFF" && file.toString("latin1", 8, 12) === "WEBP") return "webp";
  if (isHeif(file)) return "heif";
  throw new Error("Unsupported evidence format");
}

function isHeif(file: Buffer): boolean {
  if (file.length < 16 || file.toString("latin1", 4, 8) !== "ftyp") return false;
  const boxSize = file.readUInt32BE();
  if (boxSize < 16 || boxSize > file.length || boxSize > 1024) return false;
  if (HEIF_BRANDS.has(file.toString("latin1", 8, 12))) return true;
  for (let offset = 16; offset + 4 <= boxSize; offset += 4) {
    if (HEIF_BRANDS.has(file.toString("latin1", offset, offset + 4))) return true;
  }
  return false;
}

interface HeifImage {
  get_width(): number;
  get_height(): number;
  display(target: { data: Uint8ClampedArray }, callback: (result: { data: Uint8ClampedArray } | null) => void): void;
}

async function decodeHeif(file: Buffer): Promise<Photo> {
  const heif: { HeifDecoder: new () => { decode(input: Buffer): HeifImage[] } } = await require("libheif-js/wasm-bundle");
  const [image] = new heif.HeifDecoder().decode(file);
  if (!image) throw new Error("Invalid HEIF image");
  const width = image.get_width();
  const height = image.get_height();
  if (width < 1 || height < 1 || width * height > MAX_IMAGE_PIXELS) throw new Error("Unsupported image dimensions");

  const pixels = await new Promise<Uint8ClampedArray>((resolve, reject) => {
    image.display({ data: new Uint8ClampedArray(width * height * 4) }, (result) => {
      if (result) resolve(result.data);
      else reject(new Error("Invalid HEIF pixels"));
    });
  });
  return sharp(pixels, { raw: { width, height, channels: 4 }, limitInputPixels: MAX_IMAGE_PIXELS });
}
