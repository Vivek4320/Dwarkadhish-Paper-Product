export const PRINT_DPI = 300;
export const COVER_WIDTH_CM = 21.5;
export const COVER_HEIGHT_CM = 29.5;
export const COVER_WIDTH_PX_300DPI = Math.round(
  (COVER_WIDTH_CM / 2.54) * PRINT_DPI,
); // 2539 px
export const COVER_HEIGHT_PX_300DPI = Math.round(
  (COVER_HEIGHT_CM / 2.54) * PRINT_DPI,
); // 3484 px
export const SPINE_WIDTH_CM = 1.4;
export const SPREAD_WIDTH_CM = COVER_WIDTH_CM * 2 + SPINE_WIDTH_CM; // 44.4 cm
export const SPREAD_WIDTH_PX_300DPI = Math.round(
  (SPREAD_WIDTH_CM / 2.54) * PRINT_DPI,
); // 5244 px
export const SPREAD_HEIGHT_PX_300DPI = COVER_HEIGHT_PX_300DPI; // 3484 px

/**
 * Stamps DPI metadata into a JPEG's JFIF APP0 header so print apps
 * (Photoshop, CorelDRAW, Illustrator) open the file at exact physical cm size.
 */
export function setJpegDpi(jpegBytes: Uint8Array, dpi = PRINT_DPI): Uint8Array {
  if (
    jpegBytes.length < 4 ||
    jpegBytes[0] !== 0xff ||
    jpegBytes[1] !== 0xd8
  ) {
    return jpegBytes;
  }

  const hi = (dpi >> 8) & 0xff;
  const lo = dpi & 0xff;
  const out = new Uint8Array(jpegBytes);
  let pos = 2;

  while (pos + 4 < out.length) {
    if (out[pos] !== 0xff) break;
    const marker = out[pos + 1];
    if (marker === 0xda || marker === 0xd9) break;
    const segLen = (out[pos + 2] << 8) | out[pos + 3];
    if (segLen < 2 || pos + 2 + segLen > out.length) break;

    if (
      marker === 0xe0 &&
      segLen >= 16 &&
      out[pos + 4] === 0x4a && // J
      out[pos + 5] === 0x46 && // F
      out[pos + 6] === 0x49 && // I
      out[pos + 7] === 0x46 && // F
      out[pos + 8] === 0x00
    ) {
      out[pos + 11] = 1; // pixels per inch
      out[pos + 12] = hi;
      out[pos + 13] = lo;
      out[pos + 14] = hi;
      out[pos + 15] = lo;
      return out;
    }
    pos += 2 + segLen;
  }

  // Insert a standard 18-byte JFIF APP0 segment right after SOI (0xFF 0xD8).
  const app0 = new Uint8Array([
    0xff,
    0xe0,
    0x00,
    0x10,
    0x4a,
    0x46,
    0x49,
    0x46,
    0x00,
    0x01,
    0x01,
    0x01,
    hi,
    lo,
    hi,
    lo,
    0x00,
    0x00,
  ]);
  const spliced = new Uint8Array(out.length + app0.length);
  spliced.set(out.subarray(0, 2), 0);
  spliced.set(app0, 2);
  spliced.set(out.subarray(2), 2 + app0.length);
  return spliced;
}

/**
 * Builds a single-page PDF 1.4 binary wrapping a JPEG image at exact page dimensions.
 * Zero external dependencies and deterministic xref offsets.
 */
export function buildPdfFromJpeg(
  jpegBytes: Uint8Array,
  imageWidth: number,
  imageHeight: number,
  pageWidthPt = 841.89,
  pageHeightPt = (pageWidthPt * imageHeight) / imageWidth,
): Blob {
  const enc = new TextEncoder();
  const chunks: BlobPart[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(new Uint8Array(bytes));
    byteLength += bytes.length;
  };
  const pushStr = (s: string) => pushBytes(enc.encode(s));

  // "%PDF-1.4\n%\xFF\xFF\xFF\xFF\n" as exact raw bytes
  pushBytes(
    new Uint8Array([
      0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xff, 0xff,
      0xff, 0xff, 0x0a,
    ]),
  );

  const startObj = (id: number) => {
    offsets[id] = byteLength;
    pushStr(`${id} 0 obj\n`);
  };
  const endObj = () => pushStr("\nendobj\n");

  // 1: Catalog
  startObj(1);
  pushStr("<< /Type /Catalog /Pages 2 0 R >>");
  endObj();

  // 2: Pages
  startObj(2);
  pushStr("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  endObj();

  // 3: Page
  const wPt = pageWidthPt.toFixed(2);
  const hPt = pageHeightPt.toFixed(2);
  startObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`,
  );
  endObj();

  // 4: Page Contents
  const contentStream = `q ${wPt} 0 0 ${hPt} 0 0 cm /Im0 Do Q\n`;
  const contentBytes = enc.encode(contentStream);
  startObj(4);
  pushStr(`<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr("endstream");
  endObj();

  // 5: Image XObject
  startObj(5);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${imageWidth} /Height ${imageHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
  );
  pushBytes(jpegBytes);
  pushStr("\nendstream");
  endObj();

  // Cross-reference table
  const xrefOffset = byteLength;
  pushStr("xref\n0 6\n");
  pushStr("0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) {
    pushStr(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
  );

  return new Blob(chunks, { type: "application/pdf" });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * High-res PDF builder:
 * 1) Minimum 3552px wide canvas par spread draw kare chhe (zoom karta na fate),
 * 2) Bottom-left ma razor-sharp Vector Product Label (`/branding/product-label.svg`),
 * 3) Top-right ma Warrior Logo (`/branding/warrior-logo.png`) automatic lagavi de chhe,
 * 4) Pachi `buildPdfFromJpeg` call kari ne final PDF Blob return kare chhe.
 */
export async function buildBrandedPdfFromJpeg(
  jpegBytes: Uint8Array,
  imageWidth: number,
  imageHeight: number,
  pageWidthPt = 841.89,
  pageHeightPt = (pageWidthPt * imageHeight) / imageWidth,
): Promise<Blob> {
  const spreadBlob = new Blob([new Uint8Array(jpegBytes)], {
    type: "image/jpeg",
  });
  const spreadUrl = URL.createObjectURL(spreadBlob);

  try {
    const [spreadImg, labelImg, logoImg] = await Promise.all([
      loadImage(spreadUrl),
      loadImage("/branding/product-label.svg"),
      loadImage("/branding/warrior-logo.png"),
    ]);

    // Minimum 3552px width (4x of 888x590) jethi PDF zoom karta label/logo bilkul na fate
    const targetWidth = Math.max(imageWidth, 3552);
    const targetHeight = Math.round((targetWidth * imageHeight) / imageWidth);

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return buildPdfFromJpeg(
        jpegBytes,
        imageWidth,
        imageHeight,
        pageWidthPt,
        pageHeightPt,
      );
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // 1. Base spread image
    ctx.drawImage(spreadImg, 0, 0, targetWidth, targetHeight);

    // 2. Fixed Back Cover Product Label (Bottom-Left, 48.423% width)
    const labelW = targetWidth * 0.48423;
    const labelH = labelW * (1066 / 4800);
    ctx.drawImage(labelImg, 0, targetHeight - labelH, labelW, labelH);

    // 3. Fixed Front Cover Warrior Logo (Top-Right, 11.5% width)
    const logoW = targetWidth * 0.115;
    const logoH = logoW * (logoImg.naturalHeight / logoImg.naturalWidth);
    const logoX = targetWidth * (1 - 0.028) - logoW;
    const logoY = targetHeight * 0.032;
    ctx.drawImage(logoImg, logoX, logoY, logoW, logoH);

    const outBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.96),
    );
    if (!outBlob) {
      return buildPdfFromJpeg(
        jpegBytes,
        imageWidth,
        imageHeight,
        pageWidthPt,
        pageHeightPt,
      );
    }

    const outBytes = new Uint8Array(await outBlob.arrayBuffer());
    return buildPdfFromJpeg(
      outBytes,
      targetWidth,
      targetHeight,
      pageWidthPt,
      pageHeightPt,
    );
  } finally {
    URL.revokeObjectURL(spreadUrl);
  }
}
