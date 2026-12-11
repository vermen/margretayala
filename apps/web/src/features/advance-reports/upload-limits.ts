const MEBIBYTE = 1024 * 1024;
export const MAX_PHOTO_MIB = process.env.NEXT_PUBLIC_DEMO_MODE === "1" ? 4 : 16;
export const MAX_PDF_BYTES = 4 * MEBIBYTE;
export const MAX_PHOTO_BYTES = MAX_PHOTO_MIB * MEBIBYTE;
