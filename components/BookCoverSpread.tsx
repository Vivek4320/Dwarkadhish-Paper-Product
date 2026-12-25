"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  computePhotoPlacement,
  getPhotoSlotRect,
  getTemplate,
  type CoverSide,
  type PhotoFitMode,
} from "../lib/templates";

export type BookSpreadDesign = {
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
};

type InteractiveProps = {
  activeCover: CoverSide;
  onSelectSide?: (side: CoverSide) => void;
  onPickPhoto?: (side: CoverSide, event: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto?: (side: CoverSide) => void;
  onChangeTextPosition?: (
    side: CoverSide,
    pos: { x: number; y: number },
  ) => void;
  onChangePhotoPosition?: (
    side: CoverSide,
    pos: { x: number; y: number },
  ) => void;
};

type Props = {
  design: BookSpreadDesign;
  /** Legacy orders without an explicit fit mode default to "cover" to match historical rendering. */
  defaultFit?: PhotoFitMode;
  /** Compact thumbnails (e.g. template selector cards) omit upload dropzones. */
  showUploadPrompts?: boolean;
  interactive?: InteractiveProps;
  ariaLabel?: string;
  className?: string;
};

type LoadedSize = { src: string; width: number; height: number } | null;

export default function BookCoverSpread({
  design,
  defaultFit = "contain",
  showUploadPrompts = false,
  interactive,
  ariaLabel = "Notebook cover preview",
  className = "",
}: Props) {
  const template = getTemplate(design.templateId);
  const { start, end } = template.spine;

  const frontFit: PhotoFitMode = design.frontPhotoFit ?? defaultFit;
  const backFit: PhotoFitMode = design.backPhotoFit ?? defaultFit;
  const frontZoom = design.frontZoom ?? 1;
  const backZoom = design.backZoom ?? 1;
  const frontPhotoPos = design.frontPhotoPosition ?? { x: 50, y: 50 };
  const backPhotoPos = design.backPhotoPosition ?? { x: 50, y: 50 };

  const [frontSize, setFrontSize] = useState<LoadedSize>(null);
  const [backSize, setBackSize] = useState<LoadedSize>(null);

  const spreadRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<
    | { type: "text"; side: CoverSide }
    | {
        type: "photo";
        side: CoverSide;
        startX: number;
        startY: number;
        origPos: { x: number; y: number };
        slackX: number;
        slackY: number;
      }
    | null
  >(null);

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragState.current;
    if (!drag || !spreadRef.current) return;
    const rect = spreadRef.current.getBoundingClientRect();

    if (drag.type === "text" && interactive?.onChangeTextPosition) {
      const py = Math.min(
        94,
        Math.max(6, ((event.clientY - rect.top) / rect.height) * 100),
      );
      if (drag.side === "front") {
        const left = rect.left + (rect.width * end) / 100;
        const width = (rect.width * (100 - end)) / 100;
        const px = ((event.clientX - left) / width) * 100;
        interactive.onChangeTextPosition("front", {
          x: Math.min(94, Math.max(6, px)),
          y: py,
        });
      } else {
        const width = (rect.width * start) / 100;
        const px = ((event.clientX - rect.left) / width) * 100;
        interactive.onChangeTextPosition("back", {
          x: Math.min(94, Math.max(6, px)),
          y: py,
        });
      }
      return;
    }

    if (drag.type === "photo" && interactive?.onChangePhotoPosition) {
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      const scaleX = rect.width / CANVAS_WIDTH;
      const scaleY = rect.height / CANVAS_HEIGHT;
      const canvasDx = dx / scaleX;
      const canvasDy = dy / scaleY;

      const nextX =
        Math.abs(drag.slackX) > 2
          ? Math.min(
              100,
              Math.max(0, drag.origPos.x + (canvasDx / drag.slackX) * 100),
            )
          : drag.origPos.x;
      const nextY =
        Math.abs(drag.slackY) > 2
          ? Math.min(
              100,
              Math.max(0, drag.origPos.y + (canvasDy / drag.slackY) * 100),
            )
          : drag.origPos.y;

      interactive.onChangePhotoPosition(drag.side, { x: nextX, y: nextY });
    }
  }

  function clearDrag() {
    dragState.current = null;
  }

  function renderPhotoSlot(side: CoverSide) {
    const src =
      side === "front" ? design.uploadedImage : design.backUploadedImage;
    const fit = side === "front" ? frontFit : backFit;
    const zoom = side === "front" ? frontZoom : backZoom;
    const pos = side === "front" ? frontPhotoPos : backPhotoPos;
    const loaded = side === "front" ? frontSize : backSize;
    const setLoaded = side === "front" ? setFrontSize : setBackSize;
    const slot = getPhotoSlotRect(template, side, fit);

    const activeSize =
      src && loaded && loaded.src === src
        ? { width: loaded.width, height: loaded.height }
        : null;
    const placement = activeSize
      ? computePhotoPlacement(slot, activeSize, fit, zoom, pos)
      : null;

    const canDragPhoto = Boolean(
      interactive?.onChangePhotoPosition &&
        src &&
        placement &&
        (Math.abs(slot.width - placement.width) > 2 ||
          Math.abs(slot.height - placement.height) > 2),
    );

    return (
      <div
        className="absolute z-10 overflow-hidden"
        style={{
          left: `${(slot.x / CANVAS_WIDTH) * 100}%`,
          top: `${(slot.y / CANVAS_HEIGHT) * 100}%`,
          width: `${(slot.width / CANVAS_WIDTH) * 100}%`,
          height: `${(slot.height / CANVAS_HEIGHT) * 100}%`,
        }}
      >
        {src ? (
          <img
            src={src}
            alt={`${side} cover photo`}
            draggable={false}
            onLoad={(event) => {
              const img = event.currentTarget;
              if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                setLoaded({
                  src,
                  width: img.naturalWidth,
                  height: img.naturalHeight,
                });
              }
            }}
            onPointerDown={(event) => {
              if (!canDragPhoto || !placement) return;
              event.preventDefault();
              interactive?.onSelectSide?.(side);
              dragState.current = {
                type: "photo",
                side,
                startX: event.clientX,
                startY: event.clientY,
                origPos: pos,
                slackX: slot.width - placement.width,
                slackY: slot.height - placement.height,
              };
            }}
            className={
              canDragPhoto
                ? "pointer-events-auto absolute cursor-grab touch-none select-none active:cursor-grabbing"
                : "pointer-events-none absolute select-none"
            }
            style={
              placement
                ? {
                    left: `${placement.relLeftPct}%`,
                    top: `${placement.relTopPct}%`,
                    width: `${placement.relWidthPct}%`,
                    height: `${placement.relHeightPct}%`,
                    maxWidth: "none",
                    maxHeight: "none",
                  }
                : {
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: fit,
                    objectPosition: `${pos.x}% ${pos.y}%`,
                    transform: `scale(${zoom})`,
                  }
            }
          />
        ) : showUploadPrompts && interactive?.onPickPhoto ? (
          <label
            onClick={() => interactive.onSelectSide?.(side)}
            className="absolute inset-0 flex cursor-pointer items-center justify-center"
          >
            <span className="flex flex-col items-center gap-1 rounded-lg border-2 border-dashed border-[#bdb7b1] bg-white/90 px-3 py-4 text-[#77716E] sm:px-6 sm:py-6">
              <span className="text-xl leading-none sm:text-2xl">↑</span>
              <span className="text-center text-[9px] font-semibold sm:text-xs">
                Upload {side} cover photo
              </span>
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => interactive.onPickPhoto?.(side, event)}
              className="sr-only"
            />
          </label>
        ) : null}
      </div>
    );
  }

  function renderText(side: CoverSide) {
    const isFront = side === "front";
    const value = isFront ? design.coverText : design.backCoverText;
    if (!value) return null;
    const pos = isFront
      ? (design.frontTextPosition ?? { x: 50, y: 50 })
      : (design.backTextPosition ?? { x: 50, y: 50 });
    const color = isFront
      ? design.frontTextColor || "#FFFFFF"
      : design.backTextColor || "#FFFFFF";
    const size = (isFront ? design.frontTextSize : design.backTextSize) || 24;
    const bold = (isFront ? design.frontBold : design.backBold) !== false;
    const italic = Boolean(isFront ? design.frontItalic : design.backItalic);
    const canDragText = Boolean(interactive?.onChangeTextPosition);

    return (
      <div
        className="pointer-events-none absolute inset-y-0 z-30 overflow-hidden"
        style={
          isFront
            ? { left: `${end}%`, width: `${100 - end}%` }
            : { left: 0, width: `${start}%` }
        }
      >
        <span
          onPointerDown={
            canDragText
              ? (event) => {
                  event.preventDefault();
                  interactive?.onSelectSide?.(side);
                  dragState.current = { type: "text", side };
                }
              : undefined
          }
          className={
            "absolute max-w-[88%] -translate-x-1/2 -translate-y-1/2 select-none break-words text-center " +
            (canDragText
              ? "pointer-events-auto cursor-move touch-none "
              : "pointer-events-none ") +
            (bold ? "font-extrabold " : "font-medium ") +
            (italic ? "italic" : "")
          }
          style={{
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            color,
            fontSize: `${(size / 666) * 100}cqw`,
            lineHeight: 1.2,
          }}
        >
          {value}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={spreadRef}
      aria-label={ariaLabel}
      onPointerMove={interactive ? handlePointerMove : undefined}
      onPointerUp={interactive ? clearDrag : undefined}
      onPointerCancel={interactive ? clearDrag : undefined}
      onPointerLeave={interactive ? clearDrag : undefined}
      className={`relative w-full overflow-hidden bg-white ${className}`}
      style={{
        aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}`,
        containerType: "inline-size",
      }}
    >
      {/* Template base artwork */}
      <img
        src={template.image}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none"
      />

      {/* Uploaded back and front cover photos */}
      {renderPhotoSlot("back")}
      {renderPhotoSlot("front")}

      {/* Template decorative overlay (transparent center) */}
      <img
        src={template.overlay}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 z-20 h-full w-full select-none"
      />

      {/* Fixed Back Cover Product Label (Bottom-Left, Vector Sharp) */}
      <img
        src="/branding/product-label.svg"
        alt="Dwarkadhish Product Label"
        draggable={false}
        className="pointer-events-none absolute bottom-0 left-0 z-[21] select-none"
        style={{ width: `${start}%` }}
      />

      {/* Fixed Front Cover Warrior Logo (Top-Right) */}
      <img
        src="/branding/warrior-logo-web.webp"
        alt="Warrior"
        draggable={false}
        className="pointer-events-none absolute right-[2.8%] top-[3.2%] z-[21] w-[11.5%] select-none"
      />

      {/* Subtle 3D spine fold shadow aligned to template spine */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 z-[21]"
        style={{
          left: `${start}%`,
          width: `${end - start}%`,
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.16) 0%, rgba(255,255,255,0.14) 50%, rgba(0,0,0,0.16) 100%)",
        }}
      >
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-black/20" />
      </div>

      {/* Back cover quick actions, positioned inside the page like the front controls */}
      {interactive && design.backUploadedImage && (
        <div
          className="absolute bottom-3 z-[50] flex items-center gap-1.5"
          style={{ left: "1.5%", maxWidth: `calc(${start}% - 12px)` }}
        >
          <label className="cursor-pointer rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#211F1F] shadow ring-1 ring-black/10 transition hover:bg-white">
            Change
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => interactive.onPickPhoto?.("back", event)}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={() => interactive.onRemovePhoto?.("back")}
            className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#D71920] shadow ring-1 ring-black/10 transition hover:bg-white"
          >
            Remove
          </button>
        </div>
      )}

      {/* Customer cover text */}
      {renderText("back")}
      {renderText("front")}

      {/* Active cover highlight ring in editor mode */}
      {interactive && (
        <>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 z-40 transition-shadow ${
              interactive.activeCover === "back"
                ? "ring-2 ring-inset ring-[#D71920]"
                : ""
            }`}
            style={{ width: `${start}%` }}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 z-40 transition-shadow ${
              interactive.activeCover === "front"
                ? "ring-2 ring-inset ring-[#D71920]"
                : ""
            }`}
            style={{ width: `${100 - end}%` }}
          />
        </>
      )}
    </div>
  );
}
