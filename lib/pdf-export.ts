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
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };
  const pushStr = (s: string) => pushBytes(enc.encode(s));

  pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");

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

  const wPt = pageWidthPt.toFixed(2);
  const hPt = pageHeightPt.toFixed(2);

  // 3: Page
  startObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
  );
  endObj();

  // 4: Image XObject
  startObj(4);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${imageWidth} /Height ${imageHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
  );
  pushBytes(jpegBytes);
  pushStr("\nendstream");
  endObj();

  // 5: Drawing instructions
  const stream = `q ${wPt} 0 0 ${hPt} 0 0 cm /Im0 Do Q`;
  const streamBytes = enc.encode(stream);
  startObj(5);
  pushStr(`<< /Length ${streamBytes.length} >>\nstream\n`);
  pushBytes(streamBytes);
  pushStr("\nendstream");
  endObj();

  const xrefOffset = byteLength;
  pushStr("xref\n0 6\n0000000000 65535 f \n");
  for (let id = 1; id <= 5; id++) {
    pushStr(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
  );

  const total = new Uint8Array(byteLength);
  let pos = 0;
  for (const part of chunks) {
    total.set(part, pos);
    pos += part.length;
  }
  return new Blob([total], { type: "application/pdf" });
}
