"use client";

import { useState } from "react";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PRODUCT_LABEL_PATH,
  WARRIOR_LOGO_PATH,
  computePhotoPlacement,
  getBrandingBoxes,
  getPhotoSlotRect,
  getTemplate,
  type CoverSide,
  type PhotoFitMode,
} from "../lib/templates";
import {
  buildPdfFromJpeg,
  PRINT_DPI,
  setJpegDpi,
  SPREAD_HEIGHT_PX_300DPI,
  SPREAD_WIDTH_PX_300DPI,
} from "../lib/pdf-export";

type DesignOrder = {
  id: string;
  item: {
    templateId?: string;
    uploadedImage?: string | null;
    backUploadedImage?: string | null;
    coverText?: string;
    backCoverText?: string;
    frontTextColor?: string;
    backTextColor?: string;
    frontBold?: boolean;
    backBold?: boolean;
    frontItalic?: boolean;
    backItalic?: boolean;
    frontTextPosition?: { x: number; y: number };
    backTextPosition?: { x: number; y: number };
    frontTextSize?: number;
    backTextSize?: number;
    frontZoom?: number;
    backZoom?: number;
    frontPhotoFit?: PhotoFitMode;
    backPhotoFit?: PhotoFitMode;
    frontPhotoPosition?: { x: number; y: number };
    backPhotoPosition?: { x: number; y: number };
    finalDesignPhotoId?: string;
    [key: string]: unknown;
  };
};

const escapeXml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c] || c,
  );

const toPublicAssetPath = (path: string) =>
  path.startsWith("data:") || path.startsWith("http")
    ? path
    : `/${path.replace(/^\/+/, "")}`;

async function toDataUrl(path: string): Promise<string> {
  if (path.startsWith("data:")) return path;
  const response = await fetch(path);
  if (!response.ok) throw new Error("Notebook artwork could not be loaded.");
  const blob = await response.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Image conversion failed."));
    reader.onerror = () => reject(new Error("Image conversion failed."));
    reader.readAsDataURL(blob);
  });
}

async function fetchSvgLayer(
  path: string,
  box: { x: number; y: number; width: number; height: number } = {
    x: 0,
    y: 0,
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
  },
): Promise<string> {
  const response = await fetch(path);
  if (!response.ok)
    throw new Error("Template vector layer could not be loaded.");
  const raw = await response.text();
  const openTagMatch = raw.match(/<svg\b([^>]*)>/i);
  const viewBoxMatch = openTagMatch?.[1]?.match(/viewBox=["']([^"']+)["']/i);
  const viewBox = viewBoxMatch?.[1] || `0 0 ${box.width} ${box.height}`;
  const inner = raw
    .replace(/^[\s\S]*?<svg\b[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "");
  return `<svg x="${box.x.toFixed(2)}" y="${box.y.toFixed(2)}" width="${box.width.toFixed(2)}" height="${box.height.toFixed(2)}" viewBox="${escapeXml(viewBox)}" preserveAspectRatio="none">${inner}</svg>`;
}

function measureImage(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () =>
      resolve({
        width: img.naturalWidth || 1000,
        height: img.naturalHeight || 1000,
      });
    img.onerror = () => reject(new Error("Customer photo could not be read."));
    img.src = src;
  });
}

function wrapCoverText(value: string, maxWidthPx: number, fontSizePx: number) {
  const maxChars = Math.max(4, Math.floor(maxWidthPx / (fontSizePx * 0.56)));
  if (value.length <= maxChars) return [value];
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [value];
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function AdminOrderDesignDownload({
  order,
}: {
  order: DesignOrder;
}) {
  const [busy, setBusy] = useState<"svg" | "pdf" | "jpg" | "save" | null>(null);
  const [savedPhotoId, setSavedPhotoId] = useState<string | null>(
    order.item.finalDesignPhotoId || null,
  );
  const [saveMessage, setSaveMessage] = useState("");

  async function renderSvgToJpegBytes(
    svg: string,
    target: {
      width: number;
      height: number;
      viewBox?: string;
      quality?: number;
    },
  ): Promise<Uint8Array> {
    const viewBox = target.viewBox || `0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`;
    const sizedSvg = svg.replace(
      /<svg\b([^>]*)>/i,
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${target.width}" height="${target.height}" viewBox="${viewBox}" preserveAspectRatio="none">`,
    );

    const svgUrl = URL.createObjectURL(
      new Blob([sizedSvg], { type: "image/svg+xml;charset=utf-8" }),
    );
    try {
      const img = new window.Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () =>
          reject(new Error("Could not render design for export."));
        img.src = svgUrl;
      });

      const canvas = document.createElement("canvas");
      canvas.width = target.width;
      canvas.height = target.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is unavailable in this browser.");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, target.width, target.height);
      ctx.drawImage(img, 0, 0, target.width, target.height);

      const jpegBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) =>
            blob
              ? resolve(blob)
              : reject(new Error("Could not encode JPG image.")),
          "image/jpeg",
          target.quality ?? 0.98,
        );
      });
      const rawBytes = new Uint8Array(await jpegBlob.arrayBuffer());
      return setJpegDpi(rawBytes, PRINT_DPI);
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  }

  async function buildSvg() {
    const item = order.item || {};
    const template = getTemplate(item.templateId);
    const { start, end } = template.spine;
    const brandingBoxes = getBrandingBoxes(start);

    const isSvgTemplate = template.overlay.toLowerCase().endsWith(".svg");
    const isSingleOverlayTemplate = template.image === template.overlay;
    const labelPublicPath = toPublicAssetPath(PRODUCT_LABEL_PATH);
    const isSvgLabel = labelPublicPath.toLowerCase().endsWith(".svg");

    const [
      baseLayer,
      overlayLayer,
      backPhotoData,
      frontPhotoData,
      labelLayer,
      logoData,
    ] = await Promise.all([
      isSvgTemplate || isSingleOverlayTemplate
        ? Promise.resolve(
            `<rect width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" fill="#ffffff"/>`,
          )
        : toDataUrl(template.image).then(
            (href) =>
              `<image width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" preserveAspectRatio="none" xlink:href="${href}"/>`,
          ),
      isSvgTemplate
        ? fetchSvgLayer(template.overlay)
        : toDataUrl(template.overlay).then(
            (href) =>
              `<image width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" preserveAspectRatio="none" xlink:href="${href}"/>`,
          ),
      item.backUploadedImage
        ? toDataUrl(item.backUploadedImage)
        : Promise.resolve(null),
      item.uploadedImage
        ? toDataUrl(item.uploadedImage)
        : Promise.resolve(null),
      isSvgLabel
        ? fetchSvgLayer(labelPublicPath, brandingBoxes.label).catch(() => "")
        : toDataUrl(labelPublicPath)
            .then(
              (href) =>
                `<image x="${brandingBoxes.label.x.toFixed(2)}" y="${brandingBoxes.label.y.toFixed(2)}" width="${brandingBoxes.label.width.toFixed(2)}" height="${brandingBoxes.label.height.toFixed(2)}" preserveAspectRatio="none" xlink:href="${href}"/>`,
            )
            .catch(() => ""),
      toDataUrl(toPublicAssetPath(WARRIOR_LOGO_PATH)).catch(() => null),
    ]);

    const backFit: PhotoFitMode = item.backPhotoFit ?? "cover";
    const frontFit: PhotoFitMode = item.frontPhotoFit ?? "cover";
    const backSlot = getPhotoSlotRect(template, "back", backFit);
    const frontSlot = getPhotoSlotRect(template, "front", frontFit);

    const [backSize, frontSize] = await Promise.all([
      backPhotoData ? measureImage(backPhotoData) : Promise.resolve(null),
      frontPhotoData ? measureImage(frontPhotoData) : Promise.resolve(null),
    ]);

    const renderPhotoElement = (
      side: CoverSide,
      photoData: string | null,
      photoSize: { width: number; height: number } | null,
      slot: ReturnType<typeof getPhotoSlotRect>,
      fit: PhotoFitMode,
      zoom: number,
      position: { x: number; y: number },
    ) => {
      if (!photoData || !photoSize) return "";
      const placement = computePhotoPlacement(
        slot,
        photoSize,
        fit,
        zoom,
        position,
      );
      return `<image x="${placement.x.toFixed(2)}" y="${placement.y.toFixed(2)}" width="${placement.width.toFixed(2)}" height="${placement.height.toFixed(2)}" preserveAspectRatio="none" clip-path="url(#${side}-clip)" xlink:href="${photoData}"/>`;
    };

    const backW = (start / 100) * CANVAS_WIDTH;
    const frontX = (end / 100) * CANVAS_WIDTH;
    const frontW = CANVAS_WIDTH - frontX;

    const makeText = (value: string | undefined, side: CoverSide) => {
      if (!value) return "";
      const front = side === "front";
      const pos = front ? item.frontTextPosition : item.backTextPosition;
      const coverWidth = front ? frontW : backW;
      const x = front
        ? frontX + ((pos?.x ?? 50) / 100) * frontW
        : ((pos?.x ?? 50) / 100) * backW;
      const y = ((pos?.y ?? 50) / 100) * CANVAS_HEIGHT;
      const color = front
        ? item.frontTextColor || "#ffffff"
        : item.backTextColor || "#ffffff";
      const size = (front ? item.frontTextSize : item.backTextSize) || 24;
      const fontSize = (size / 666) * CANVAS_WIDTH;
      const bold = (front ? item.frontBold : item.backBold) !== false;
      const italic = (front ? item.frontItalic : item.backItalic)
        ? "italic"
        : "normal";

      const lines = wrapCoverText(value, coverWidth * 0.88, fontSize);
      const lineHeight = fontSize * 1.2;
      const startY = y - ((lines.length - 1) * lineHeight) / 2;

      return lines
        .map(
          (line, idx) =>
            `<text x="${x.toFixed(2)}" y="${(startY + idx * lineHeight).toFixed(2)}" text-anchor="middle" dominant-baseline="central" fill="${escapeXml(color)}" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize.toFixed(2)}" font-weight="${bold ? 800 : 500}" font-style="${italic}">${escapeXml(line)}</text>`,
        )
        .join("");
    };

    const backPhotoSvg = renderPhotoElement(
      "back",
      backPhotoData,
      backSize,
      backSlot,
      backFit,
      item.backZoom ?? 1,
      item.backPhotoPosition ?? { x: 50, y: 50 },
    );
    const frontPhotoSvg = renderPhotoElement(
      "front",
      frontPhotoData,
      frontSize,
      frontSlot,
      frontFit,
      item.frontZoom ?? 1,
      item.frontPhotoPosition ?? { x: 50, y: 50 },
    );

    const brandingSvg = [
      labelLayer,
      logoData
        ? `<image x="${brandingBoxes.logo.x.toFixed(2)}" y="${brandingBoxes.logo.y.toFixed(2)}" width="${brandingBoxes.logo.width.toFixed(2)}" height="${brandingBoxes.logo.height.toFixed(2)}" preserveAspectRatio="xMidYMid meet" xlink:href="${logoData}"/>`
        : "",
    ].join("");

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" viewBox="0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}">
<title>Dwarkadhish order ${escapeXml(order.id)}</title>
<defs>
<clipPath id="back-clip"><rect x="${backSlot.x.toFixed(2)}" y="${backSlot.y.toFixed(2)}" width="${backSlot.width.toFixed(2)}" height="${backSlot.height.toFixed(2)}"/></clipPath>
<clipPath id="front-clip"><rect x="${frontSlot.x.toFixed(2)}" y="${frontSlot.y.toFixed(2)}" width="${frontSlot.width.toFixed(2)}" height="${frontSlot.height.toFixed(2)}"/></clipPath>
</defs>
<g id="template-background">${baseLayer}</g>
<g id="customer-back-photo">${backPhotoSvg}</g>
<g id="customer-front-photo">${frontPhotoSvg}</g>
<g id="template-overlay">${overlayLayer}</g>
<g id="template-branding">${brandingSvg}</g>
<g id="customer-back-text">${makeText(item.backCoverText, "back")}</g>
<g id="customer-front-text">${makeText(item.coverText, "front")}</g>
</svg>`;
  }

  async function downloadSvg() {
    setBusy("svg");
    try {
      const svg = await buildSvg();
      triggerDownload(
        new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
        `Dwarkadhish-Order-${order.id.slice(0, 8)}-Editable.svg`,
      );
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "SVG export failed.",
      );
    } finally {
      setBusy(null);
    }
  }

  async function downloadPdf() {
    setBusy("pdf");
    try {
      const svg = await buildSvg();
      const jpegBytes = await renderSvgToJpegBytes(svg, {
        width: SPREAD_WIDTH_PX_300DPI,
        height: SPREAD_HEIGHT_PX_300DPI,
        viewBox: `0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`,
        quality: 0.98,
      });
      const pdfBlob = buildPdfFromJpeg(
        jpegBytes,
        CANVAS_WIDTH * 2,
        CANVAS_HEIGHT * 2,
      );
      triggerDownload(
        pdfBlob,
        `Dwarkadhish-Order-${order.id.slice(0, 8)}-Print.pdf`,
      );
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "PDF export failed.",
      );
    } finally {
      setBusy(null);
    }
  }

  async function saveFinalDesign() {
    setBusy("save");
    setSaveMessage("");
    try {
      const svg = await buildSvg();
      const jpegBytes = await renderSvgToJpegBytes(svg, {
        width: SPREAD_WIDTH_PX_300DPI,
        height: SPREAD_HEIGHT_PX_300DPI,
        viewBox: `0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`,
        quality: 0.96,
      });
      const payload = new ArrayBuffer(jpegBytes.byteLength);
      new Uint8Array(payload).set(jpegBytes);
      const response = await fetch(`/api/admin/orders/${order.id}/design`, {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: payload,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "Could not save final design.");
      }
      setSavedPhotoId(result.id);
      setSaveMessage("Final design saved privately.");
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setBusy(null);
    }
  }

  async function downloadJpg() {
    setBusy("jpg");
    try {
      const svg = await buildSvg();
      const jpegBytes = await renderSvgToJpegBytes(svg, {
        width: SPREAD_WIDTH_PX_300DPI,
        height: SPREAD_HEIGHT_PX_300DPI,
        viewBox: `0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`,
        quality: 0.98,
      });

      const stampedBytes = setJpegDpi(jpegBytes, PRINT_DPI);
      const blobBuffer = new ArrayBuffer(stampedBytes.byteLength);
      new Uint8Array(blobBuffer).set(stampedBytes);

      triggerDownload(
        new Blob([blobBuffer], { type: "image/jpeg" }),
        `Dwarkadhish-Order-${order.id.slice(0, 8)}-43x29.5cm-300DPI.jpg`,
      );
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "JPG export failed.",
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        type="button"
        onClick={() => void downloadSvg()}
        disabled={busy !== null}
        className="whitespace-nowrap rounded-lg border border-[#d71920] px-3 py-2 text-[10px] font-bold text-[#d71920] hover:bg-[#fff2f2] disabled:opacity-50"
      >
        {busy === "svg" ? "Preparing..." : "Editable SVG"}
      </button>
      <button
        type="button"
        onClick={() => void downloadPdf()}
        disabled={busy !== null}
        className="whitespace-nowrap rounded-lg bg-[#d71920] px-3 py-2 text-[10px] font-bold text-white hover:bg-[#b9151b] disabled:opacity-50"
      >
        {busy === "pdf" ? "Preparing..." : "Print PDF"}
      </button>
      <button
        type="button"
        onClick={() => void saveFinalDesign()}
        disabled={busy !== null || Boolean(savedPhotoId)}
        className="whitespace-nowrap rounded-lg border border-[#d9ad4e] bg-[#fff9e9] px-3 py-2 text-[10px] font-bold text-[#76540c] hover:bg-[#fff1c9] disabled:opacity-50"
      >
        {busy === "save"
          ? "Saving..."
          : savedPhotoId
            ? "Saved ✓"
            : "Save Final Image"}
      </button>
      {savedPhotoId && (
        <a
          href={`/api/photos/${savedPhotoId}`}
          target="_blank"
          rel="noreferrer"
          className="whitespace-nowrap rounded-lg border border-[#e5e5e5] px-3 py-2 text-[10px] font-bold text-[#444] hover:bg-[#f7f7f7]"
        >
          View Saved Image
        </a>
      )}
      {saveMessage && (
        <span role="status" className="self-center text-[10px] text-[#777]">
          {saveMessage}
        </span>
      )}
      <button
        type="button"
        onClick={() => void downloadJpg()}
        disabled={busy !== null}
        title="Combined Back + Spine + Front cover JPG (Landscape 43 × 29.5 cm @ 300 DPI)"
        className="whitespace-nowrap rounded-lg border border-[#211F1F] bg-[#211F1F] px-3 py-2 text-[10px] font-bold text-white hover:bg-[#383535] disabled:opacity-50"
      >
        {busy === "jpg" ? "Preparing..." : "Print JPG (43×29.5cm)"}
      </button>
    </div>
  );
}
