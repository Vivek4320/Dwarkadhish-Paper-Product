"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { SignIn, useUser } from "@clerk/nextjs";
import { ChangeEvent, PointerEvent, useEffect, useRef, useState } from "react";
import AuthLoading from "./AuthLoading";
import BookCoverSpread from "./BookCoverSpread";
import { addToCart, uploadPhoto } from "../lib/cart-client";
import { prepareImage } from "../lib/image-client";
import { MAX_QUANTITY, MIN_ORDER_QUANTITY } from "../lib/pricing";
import {
  BOOK_TEMPLATES,
  getTemplate,
  type PhotoFitMode,
} from "../lib/templates";

const pageOptions = [{ pages: 176, label: "176 pages" }];

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.05;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export type BookCategory = "classic" | "nature" | "birthday";

const bookCategories: {
  id: BookCategory;
  label: string;
  description: string;
}[] = [
  {
    id: "classic",
    label: "Classic",
    description: "Existing notebook cover designs",
  },
  {
    id: "nature",
    label: "Nature",
    description: "Nature collection · fixed back & customisable front",
  },
  {
    id: "birthday",
    label: "Special Occasions",
    description:
      "Special Occasions · Happy Birthday collection with fixed back & customisable front",
  },
];

type OverlayTemplate = {
  id: string;
  name: string;
  color: string;
  overlayUrl: string;
};

const NATURE_TEMPLATES: OverlayTemplate[] = [
  {
    id: "nature-1",
    name: "Youva Yellow",
    color: "#FBBF04",
    overlayUrl: "/Templates/nature/overlay1_youvayellow_clean.png",
  },
  {
    id: "nature-2",
    name: "Royal Blue",
    color: "#1D4ED8",
    overlayUrl: "/Templates/nature/overlay2_royalblue_clean.png",
  },
  {
    id: "nature-3",
    name: "Emerald Green",
    color: "#059669",
    overlayUrl: "/Templates/nature/overlay3_emeraldgreen_clean.png",
  },
];

const BIRTHDAY_TEMPLATES: OverlayTemplate[] = [
  {
    id: "bday-1",
    name: "Cake & Satin Ribbons",
    color: "#E8B4B8",
    overlayUrl: "/Templates/birthday/cake_satin_ribbons.png",
  },
  {
    id: "bday-2",
    name: "Cherry Blossom & Butterflies",
    color: "#F4C2C2",
    overlayUrl: "/Templates/birthday/cherry_blossom_butterflies.png",
  },
  {
    id: "bday-3",
    name: "Watercolor Bunting",
    color: "#60A5FA",
    overlayUrl: "/Templates/birthday/watercolor_bunting.png",
  },
  {
    id: "bday-4",
    name: "Peach Champagne",
    color: "#FDBA74",
    overlayUrl: "/Templates/birthday/peach_champagne.png",
  },
  {
    id: "bday-5",
    name: "Lavender Dream",
    color: "#C084FC",
    overlayUrl: "/Templates/birthday/lavender_dream.png",
  },
  {
    id: "bday-6",
    name: "Party Polaroid",
    color: "#F43F5E",
    overlayUrl: "/Templates/birthday/party_polaroid.png",
  },
];

function OverlaySpreadPreview({
  template,
  uploadedImage,
  frontZoom,
  frontPhotoFit,
  frontPhotoPosition,
  interactive = false,
  onPickFrontPhoto,
  onRemoveFrontPhoto,
  onChangeFrontPhotoPosition,
  coverText,
  textColor,
  textSize,
  textBold,
  textItalic,
  textPosition,
  onChangeTextPosition,
  imageAccept = ".jpg,.jpeg,.png",
}: {
  template: OverlayTemplate;
  uploadedImage?: string | null;
  coverText?: string;
  textColor?: string;
  textSize?: number;
  textBold?: boolean;
  textItalic?: boolean;
  textPosition?: { x: number; y: number };
  onChangeTextPosition?: (pos: { x: number; y: number }) => void;
  frontZoom?: number;
  frontPhotoFit?: PhotoFitMode;
  frontPhotoPosition?: { x: number; y: number };
  interactive?: boolean;
  onPickFrontPhoto?: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemoveFrontPhoto?: () => void;
  onChangeFrontPhotoPosition?: (pos: { x: number; y: number }) => void;
  imageAccept?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textAreaRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [draggingText, setDraggingText] = useState(false);
  const textDragRef = useRef(false);
  const textPos = textPosition ?? { x: 50, y: 50 };

  const posX = frontPhotoPosition?.x ?? 50;
  const posY = frontPhotoPosition?.y ?? 50;

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!interactive || !uploadedImage || !onChangeFrontPhotoPosition) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      origX: posX,
      origY: posY,
    };
    setDragging(true);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (
      !dragRef.current ||
      !containerRef.current ||
      !onChangeFrontPhotoPosition
    ) {
      return;
    }
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dxPct = ((event.clientX - dragRef.current.startX) / rect.width) * 100;
    const dyPct =
      ((event.clientY - dragRef.current.startY) / rect.height) * 100;

    onChangeFrontPhotoPosition({
      x: Math.round(clamp(dragRef.current.origX - dxPct, 0, 100)),
      y: Math.round(clamp(dragRef.current.origY - dyPct, 0, 100)),
    });
  }

  function handlePointerEnd() {
    dragRef.current = null;
    textDragRef.current = false;
    setDragging(false);
    setDraggingText(false);
  }

  return (
    <div
      className="relative aspect-[888/590] w-full overflow-hidden rounded-[3px] bg-white"
      onPointerMove={(event) => {
        if (!textDragRef.current || !onChangeTextPosition) return;
        const rect = textAreaRef.current?.getBoundingClientRect();
        if (!rect || !rect.width || !rect.height) return;
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        onChangeTextPosition({ x: clamp(x, 5, 95), y: clamp(y, 5, 95) });
      }}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
    >
      {/* Right side (Front cover) — user photo sits underneath the overlay */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`absolute bottom-0 right-0 top-0 z-0 w-[48.423%] overflow-hidden bg-white ${
          interactive && uploadedImage
            ? dragging
              ? "cursor-grabbing touch-none"
              : "cursor-grab touch-none"
            : ""
        }`}
      >
        {uploadedImage ? (
          <img
            src={uploadedImage}
            alt="Front cover custom photo"
            draggable={false}
            className="h-full w-full select-none"
            style={{
              objectFit: frontPhotoFit === "contain" ? "contain" : "cover",
              objectPosition: `${posX}% ${posY}%`,
              transformOrigin: `${posX}% ${posY}%`,
              transform: `scale(${frontZoom ?? 1})`,
            }}
          />
        ) : interactive ? (
          <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1.5 px-4 text-center transition hover:bg-[#FAF7F2]">
            <span className="rounded-full bg-[#FFF2F0] px-3 py-1 text-[10px] font-bold text-[#D71920]">
              ＋ Upload front photo
            </span>
            <span className="hidden text-[9px] text-[#8A817A] sm:block">
              JPG / PNG (max 5 MB) · iPhone: HEIC supported
            </span>
            <input
              type="file"
              accept={imageAccept}
              onChange={onPickFrontPhoto}
              className="sr-only"
            />
          </label>
        ) : null}
      </div>

      {/* Fixed Back Page + Front Transparent Overlay PNG */}
      <img
        src={template.overlayUrl}
        alt={template.name}
        className="pointer-events-none relative z-10 block h-full w-full select-none object-fill"
      />

      {/* Fixed Back Cover Product Label (Bottom-Left, 100% Vector Sharp) */}
      <img
        src="/branding/product-label.svg"
        alt="Dwarkadhish Product Label"
        className="pointer-events-none absolute bottom-0 left-0 z-20 w-[48.423%] select-none"
      />

      {/* Fixed Front Cover Warrior Logo (Top-Right) */}
      <img
        src="/branding/warrior-logo-web.webp"
        alt="Warrior"
        className="pointer-events-none absolute right-[2.8%] top-[3.2%] z-20 w-[11.5%] select-none"
      />

      {/* Customer text is clipped to the clear photo area, between the template's decorative bands. */}
      <div
        ref={textAreaRef}
        className="pointer-events-none absolute bottom-[17%] right-0 top-[24%] z-30 w-[48.423%] overflow-hidden"
      >
        {uploadedImage && coverText && (
          <span
            onPointerDown={(event) => {
              if (!interactive || !onChangeTextPosition) return;
              event.preventDefault();
              event.stopPropagation();
              event.currentTarget.setPointerCapture(event.pointerId);
              textDragRef.current = true;
              setDraggingText(true);
            }}
            className={
              "pointer-events-auto absolute max-w-[90%] -translate-x-1/2 -translate-y-1/2 break-words text-center " +
              (interactive
                ? "cursor-move touch-none select-none "
                : "pointer-events-none ") +
              (textBold === false ? "font-medium " : "font-extrabold ") +
              (textItalic ? "italic" : "")
            }
            style={{
              left: `${textPos.x}%`,
              top: `${textPos.y}%`,
              color: textColor || "#FFFFFF",
              fontSize: `${((textSize || 24) / 666) * 100}cqw`,
              lineHeight: 1.2,
            }}
          >
            {coverText}
          </span>
        )}
      </div>

      {/* Front photo quick actions when interactive and photo is uploaded */}
      {interactive && uploadedImage && (
        <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5">
          <label className="cursor-pointer rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#211F1F] shadow ring-1 ring-black/10 transition hover:bg-white">
            Change
            <input
              type="file"
              accept={imageAccept}
              onChange={onPickFrontPhoto}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={onRemoveFrontPhoto}
            className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#D71920] shadow ring-1 ring-black/10 transition hover:bg-white"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}

export default function CustomizeBookPage({
  category,
}: {
  category: BookCategory;
}) {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();
  const [templateId, setTemplateId] = useState<string>(BOOK_TEMPLATES[0].id);
  const [natureTemplateId, setNatureTemplateId] = useState<string>(
    NATURE_TEMPLATES[0].id,
  );
  const [birthdayTemplateId, setBirthdayTemplateId] = useState<string>(
    BIRTHDAY_TEMPLATES[0].id,
  );
  const [showAllTemplates, setShowAllTemplates] = useState(true);
  const [coverColor, setCoverColor] = useState("#FFFFFF");
  const [coverText, setCoverText] = useState("");
  const [backCoverColor, setBackCoverColor] = useState("#F7F7F5");
  const [backCoverText, setBackCoverText] = useState("");
  const [frontTextColor, setFrontTextColor] = useState("#FFFFFF");
  const [backTextColor, setBackTextColor] = useState("#FFFFFF");
  const [frontTextSize, setFrontTextSize] = useState(24);
  const [backTextSize, setBackTextSize] = useState(24);
  const [frontBold, setFrontBold] = useState(true);
  const [backBold, setBackBold] = useState(true);
  const [frontItalic, setFrontItalic] = useState(false);
  const [backItalic, setBackItalic] = useState(false);
  const [frontTextPosition, setFrontTextPosition] = useState({ x: 50, y: 50 });
  const [backTextPosition, setBackTextPosition] = useState({ x: 50, y: 50 });
  const [backUploadedImage, setBackUploadedImage] = useState<string | null>(
    () => {
      if (typeof window === "undefined") return null;
      return sessionStorage.getItem("dwarkadhish-customize-back-photo");
    },
  );
  const [frontZoom, setFrontZoom] = useState(1);
  const [backZoom, setBackZoom] = useState(1);
  const [frontPhotoFit, setFrontPhotoFit] = useState<PhotoFitMode>("cover");
  const [backPhotoFit, setBackPhotoFit] = useState<PhotoFitMode>("cover");
  const [frontPhotoPosition, setFrontPhotoPosition] = useState({
    x: 50,
    y: 50,
  });
  const [backPhotoPosition, setBackPhotoPosition] = useState({
    x: 50,
    y: 50,
  });
  const [activeCover, setActiveCover] = useState<"front" | "back">("front");
  const [quantity, setQuantity] = useState(MIN_ORDER_QUANTITY);
  const [quantityInput, setQuantityInput] = useState(
    String(MIN_ORDER_QUANTITY),
  );
  const [serverPrices, setServerPrices] = useState<Record<number, number>>({});
  const [pages, setPages] = useState(176);
  const [uploadedImage, setUploadedImage] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return sessionStorage.getItem("dwarkadhish-customize-front-photo");
  });
  const [message, setMessage] = useState("");
  const [addedToCart, setAddedToCart] = useState(false);
  const [cartBusy, setCartBusy] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [showBuyLogin, setShowBuyLogin] = useState(false);

  const isIPhoneOrIPad =
    typeof navigator !== "undefined" &&
    (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
  const imageAccept = isIPhoneOrIPad
    ? ".jpg,.jpeg,.png,.heic,.heif,image/heic,image/heif"
    : ".jpg,.jpeg,.png";

  const isOverlayCategory = category === "nature" || category === "birthday";
  const requiresBackPhoto = String(category).toLowerCase() === "classic";
  const overlayTemplates =
    category === "birthday" ? BIRTHDAY_TEMPLATES : NATURE_TEMPLATES;
  const activeOverlayTemplateId =
    category === "birthday" ? birthdayTemplateId : natureTemplateId;

  useEffect(() => {
    if (uploadedImage) {
      sessionStorage.setItem(
        "dwarkadhish-customize-front-photo",
        uploadedImage,
      );
    } else {
      sessionStorage.removeItem("dwarkadhish-customize-front-photo");
    }
  }, [uploadedImage]);

  useEffect(() => {
    if (backUploadedImage) {
      sessionStorage.setItem(
        "dwarkadhish-customize-back-photo",
        backUploadedImage,
      );
    } else {
      sessionStorage.removeItem("dwarkadhish-customize-back-photo");
    }
  }, [backUploadedImage]);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      sessionStorage.removeItem("dwarkadhish-pending-auth-checkout");
      setShowBuyLogin(false);
    }
  }, [isLoaded, isSignedIn]);

  useEffect(() => {
    fetch("/api/pricing", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Price request failed.");
        return response.json();
      })
      .then((data: { pagePrices?: Record<number, number> }) => {
        const price = data.pagePrices?.[176];
        if (typeof price !== "number") {
          throw new Error("Price is missing.");
        }
        setServerPrices(data.pagePrices || {});
        setMessage("");
      })
      .catch(() =>
        setMessage(
          "Unable to load current price. Please refresh and try again.",
        ),
      );
  }, []);

  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <AuthLoading label="Checking your account..." />
      </main>
    );
  }

  const selectedTemplate = getTemplate(templateId);
  const selectedOverlayTemplate =
    overlayTemplates.find((item) => item.id === activeOverlayTemplateId) ??
    overlayTemplates[0];
  const unitPrice = serverPrices[pages] ?? 0;
  const total = unitPrice * quantity;

  const editingSide: "front" | "back" = isOverlayCategory
    ? "front"
    : activeCover;
  const activeHasPhoto =
    editingSide === "front"
      ? Boolean(uploadedImage)
      : Boolean(backUploadedImage);
  const activeZoom = editingSide === "front" ? frontZoom : backZoom;
  const activePhotoFit = editingSide === "front" ? frontPhotoFit : backPhotoFit;
  const activePhotoPosition =
    editingSide === "front" ? frontPhotoPosition : backPhotoPosition;

  function updateActiveZoom(nextZoom: number) {
    const clamped = Number(clamp(nextZoom, MIN_ZOOM, MAX_ZOOM).toFixed(2));
    if (editingSide === "front") {
      setFrontZoom(clamped);
    } else {
      setBackZoom(clamped);
    }
  }

  function updateActivePhotoPosition(next: { x?: number; y?: number }) {
    if (editingSide === "front") {
      setFrontPhotoPosition((prev) => ({
        x: next.x !== undefined ? clamp(next.x, 0, 100) : prev.x,
        y: next.y !== undefined ? clamp(next.y, 0, 100) : prev.y,
      }));
    } else {
      setBackPhotoPosition((prev) => ({
        x: next.x !== undefined ? clamp(next.x, 0, 100) : prev.x,
        y: next.y !== undefined ? clamp(next.y, 0, 100) : prev.y,
      }));
    }
  }

  function updateActivePhotoFit(fit: PhotoFitMode) {
    if (editingSide === "front") {
      setFrontPhotoFit(fit);
    } else {
      setBackPhotoFit(fit);
    }
  }

  function resetActivePhotoFraming() {
    if (editingSide === "front") {
      setFrontZoom(1);
      setFrontPhotoFit("cover");
      setFrontPhotoPosition({ x: 50, y: 50 });
    } else {
      setBackZoom(1);
      setBackPhotoFit("cover");
      setBackPhotoPosition({ x: 50, y: 50 });
    }
  }

  function selectTemplate(id: string) {
    if (isOverlayCategory) {
      const overlayTemplate = overlayTemplates.find((item) => item.id === id);
      if (!overlayTemplate) return;
      if (category === "birthday") {
        setBirthdayTemplateId(id);
      } else {
        setNatureTemplateId(id);
      }
      setCoverColor(overlayTemplate.color);
      setMessage("");
      return;
    }

    const template = BOOK_TEMPLATES.find((item) => item.id === id);
    if (!template) return;
    setTemplateId(id);
    if (activeCover === "front") {
      setCoverColor(template.color);
      if (template.text) setCoverText(template.text);
    } else {
      setBackCoverColor(template.color);
      if (template.text) setBackCoverText(template.text);
    }
    setMessage("");
  }

  async function handleUpload(
    event: ChangeEvent<HTMLInputElement>,
    side: "front" | "back",
  ) {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file || (isOverlayCategory && side === "back")) return;

    function reject(text: string) {
      setMessage(text);
      window.alert(text);
    }

    // File na naam nu extension ane andar no data banne check
    const extension = file.name.split(".").pop()?.toLowerCase();
    const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const isJpg =
      (extension === "jpg" || extension === "jpeg") &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff;
    const isPng =
      extension === "png" &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47;
    const heifBrand = new TextDecoder().decode(bytes.slice(8, 12));
    const isHeic =
      (extension === "heic" || extension === "heif") &&
      ["heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(heifBrand);

    if (isHeic && !isIPhoneOrIPad) {
      reject(
        "HEIC/HEIF uploads are currently supported on iPhone and iPad. Please choose a JPG or PNG image on this device.",
      );
      return;
    }
    if (!isJpg && !isPng && !(isHeic && isIPhoneOrIPad)) {
      reject(
        isIPhoneOrIPad
          ? "Please upload a valid JPG, PNG or iPhone HEIC/HEIF image."
          : "Please upload a valid JPG or PNG image.",
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject("The selected image must be 5 MB or smaller.");
      return;
    }

    try {
      // Resize/compress immediately so mobile browsers don't keep a full-size
      // camera photo in React state and sessionStorage.
      const sourceReader = new FileReader();
      const sourceDataUrl = await new Promise<string>((resolve, reject) => {
        sourceReader.onload = () =>
          typeof sourceReader.result === "string"
            ? resolve(sourceReader.result)
            : reject(new Error("Could not read the selected image."));
        sourceReader.onerror = () =>
          reject(new Error("Could not read the selected image."));
        sourceReader.readAsDataURL(file);
      });
      const optimizedBlob = await prepareImage(sourceDataUrl);
      const optimizedImage = await new Promise<string>((resolve, reject) => {
        const optimizedReader = new FileReader();
        optimizedReader.onload = () =>
          typeof optimizedReader.result === "string"
            ? resolve(optimizedReader.result)
            : reject(new Error("Could not prepare the selected image."));
        optimizedReader.onerror = () =>
          reject(new Error("Could not prepare the selected image."));
        optimizedReader.readAsDataURL(optimizedBlob);
      });

      if (side === "front") {
        setUploadedImage(optimizedImage);
        setFrontPhotoFit("cover");
        setFrontZoom(1);
        setFrontPhotoPosition({ x: 50, y: 50 });
      } else {
        setBackUploadedImage(optimizedImage);
        setBackPhotoFit("cover");
        setBackZoom(1);
        setBackPhotoPosition({ x: 50, y: 50 });
      }
      setMessage(
        `${side === "front" ? "Front" : "Back"} cover image added and optimized for mobile.`,
      );
    } catch (error) {
      const text =
        error instanceof Error
          ? error.message
          : "Could not prepare the selected image. Please try another JPG or PNG.";
      setMessage(text);
      window.alert(text);
    }
  }

  function removeImage(side: "front" | "back") {
    if (side === "front") {
      setUploadedImage(null);
      setFrontZoom(1);
      setFrontPhotoFit("cover");
      setFrontPhotoPosition({ x: 50, y: 50 });
    } else {
      setBackUploadedImage(null);
      setBackZoom(1);
      setBackPhotoFit("cover");
      setBackPhotoPosition({ x: 50, y: 50 });
    }
    setMessage(`${side === "front" ? "Front" : "Back"} cover image removed.`);
  }

  function resetDesign() {
    setTemplateId(BOOK_TEMPLATES[0].id);
    setNatureTemplateId(NATURE_TEMPLATES[0].id);
    setBirthdayTemplateId(BIRTHDAY_TEMPLATES[0].id);
    setCoverColor(BOOK_TEMPLATES[0].color);
    setCoverText("");
    setBackCoverColor("#FFFFFF");
    setBackCoverText("");
    setFrontTextColor("#FFFFFF");
    setBackTextColor("#FFFFFF");
    setFrontBold(true);
    setBackBold(true);
    setFrontItalic(false);
    setBackItalic(false);
    setFrontTextPosition({ x: 50, y: 50 });
    setBackTextPosition({ x: 50, y: 50 });
    setBackUploadedImage(null);
    setFrontZoom(1);
    setBackZoom(1);
    setFrontPhotoFit("cover");
    setBackPhotoFit("cover");
    setFrontPhotoPosition({ x: 50, y: 50 });
    setBackPhotoPosition({ x: 50, y: 50 });
    setActiveCover("front");
    setQuantity(MIN_ORDER_QUANTITY);
    setPages(176);
    setUploadedImage(null);
    setMessage("Design reset to Template 1.");
  }

  async function saveToCart() {
    if (cartBusy) return;
    setCartBusy(true);
    setAddedToCart(false);
    setMessage("Adding to cart...");
    try {
      const upload = async (image: string | null) =>
        image ? uploadPhoto(await prepareImage(image)) : null;
      const [frontPhotoId, backPhotoId] = await Promise.all([
        upload(uploadedImage),
        isOverlayCategory ? Promise.resolve(null) : upload(backUploadedImage),
      ]);
      await addToCart({
        templateId: isOverlayCategory ? activeOverlayTemplateId : templateId,
        pages,
        quantity,
        frontPhotoId,
        backPhotoId,
        design: {
          category,
          coverText,
          backCoverText,
          frontTextColor,
          backTextColor,
          frontBold,
          backBold,
          frontItalic,
          backItalic,
          frontTextPosition,
          backTextPosition,
          frontTextSize,
          backTextSize,
          frontZoom,
          backZoom,
          frontPhotoFit,
          backPhotoFit,
          frontPhotoPosition,
          backPhotoPosition,
        },
      });
      setMessage("Added to your cart.");
      setAddedToCart(true);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not add to cart.",
      );
    } finally {
      setCartBusy(false);
    }
  }

  async function submitDesign(action: "cart" | "buy") {
    if (action === "buy") {
      if (!uploadedImage) {
        const text =
          "Please upload a front cover photo before buying your notebook.";
        setActiveCover("front");
        setMessage(text);
        window.alert(text);
        return;
      }

      // Classic designs require separate customer photos on both covers.
      if (requiresBackPhoto && !backUploadedImage) {
        const text =
          "Please upload a back cover photo too. Both front and back photos are required before checkout.";
        setActiveCover("back");
        setMessage(text);
        window.alert(text);
        return;
      }
    }

    if (action === "cart") {
      void saveToCart();
      return;
    }

    if (checkoutBusy) return;
    setCheckoutBusy(true);
    setMessage("Preparing your cover images...");

    try {
      const toDataUrl = (blob: Blob) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            typeof reader.result === "string"
              ? resolve(reader.result)
              : reject(new Error("Could not prepare the cover image."));
          reader.onerror = () =>
            reject(new Error("Could not prepare the cover image."));
          reader.readAsDataURL(blob);
        });
      const [optimizedFront, optimizedBack] = await Promise.all([
        uploadedImage
          ? prepareImage(uploadedImage).then(toDataUrl)
          : Promise.resolve(null),
        backUploadedImage
          ? prepareImage(backUploadedImage).then(toDataUrl)
          : Promise.resolve(null),
      ]);

      const checkoutItem = {
        category,
        templateId: isOverlayCategory ? activeOverlayTemplateId : templateId,
        templateName: isOverlayCategory
          ? selectedOverlayTemplate.name
          : selectedTemplate.name,
        coverColor,
        coverText,
        uploadedImage: optimizedFront,
        backCoverColor,
        backCoverText,
        backUploadedImage: isOverlayCategory ? null : optimizedBack,
        frontTextColor,
        backTextColor,
        frontBold,
        backBold,
        frontItalic,
        backItalic,
        frontTextPosition,
        backTextPosition,
        frontTextSize,
        backTextSize,
        frontZoom,
        backZoom,
        frontPhotoFit,
        backPhotoFit,
        frontPhotoPosition,
        backPhotoPosition,
        pages,
        quantity,
        unitPrice,
        total,
      };
      sessionStorage.setItem(
        "dwarkadhish-checkout-item",
        JSON.stringify(checkoutItem),
      );
      if (!isSignedIn) {
        sessionStorage.removeItem("dwarkadhish-pending-auth-checkout");
        setShowBuyLogin(true);
        setCheckoutBusy(false);
        return;
      }
      router.push("/checkout");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not prepare your images. Please try again.",
      );
      setCheckoutBusy(false);
    }
  }

  return (
    <>
      {showBuyLogin && !isSignedIn && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-8">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="buy-login-title"
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="buy-login-title"
                  className="text-xl font-bold text-[#211F1F]"
                >
                  Login required to continue
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#77716E]">
                  Your notebook design is saved. Please sign in or create an
                  account to continue to checkout.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowBuyLogin(false);
                  sessionStorage.removeItem(
                    "dwarkadhish-pending-auth-checkout",
                  );
                }}
                aria-label="Close login dialog"
                className="rounded-full px-2 py-1 text-xl text-[#77716E] hover:bg-[#F7F5F1]"
              >
                ×
              </button>
            </div>
            <div className="flex justify-center">
              <SignIn
                routing="hash"
                forceRedirectUrl={
                  typeof window !== "undefined"
                    ? window.location.href
                    : "/customize-book"
                }
              />
            </div>
          </section>
        </div>
      )}
      <main className="customize-page min-h-screen overflow-x-clip bg-white font-[Arial,Helvetica,sans-serif] text-[#211F1F]">
        <div className="border-b border-[#E9E3DD] bg-white px-3 py-3 sm:px-8 sm:py-4 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <Link
              href="/customize-book"
              className="inline-flex items-center gap-2 md:ml-9 rounded-full border border-[#e5ded4] bg-white px-4 py-2.5 text-xs font-bold text-[#514c45] shadow-sm transition hover:border-[#d9252b] hover:text-[#d9252b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9252b] focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">←</span> Back to Categories
            </Link>
          </div>
        </div>

        <div className="customize-content mx-auto max-w-7xl px-3 pb-12 pt-5 sm:px-8 sm:pb-20 sm:pt-8 lg:px-10">
          <p className="text-xs text-[#6E6966]">
            <Link href="/" className="hover:text-[#D71920]">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/products" className="hover:text-[#D71920]">
              Products
            </Link>{" "}
            / <span className="text-[#D71920]">Customize Book</span>
          </p>
          <div className="mt-7">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-[38px]">
              Customise your notebook
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-[#6E6966] sm:text-[15px]">
              Personalise your cover, adjust quantity and prepare your notebook
              design.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E9E3DD] bg-[#FDFBF8] p-4">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8A7A69]">
                  Selected category
                </span>
                <span className="mt-1 block text-sm font-bold">
                  {bookCategories.find((item) => item.id === category)?.label}
                </span>
              </div>
              <Link
                href="/customize-book"
                className="rounded-full border border-[#D71920] bg-white px-4 py-2.5 text-xs font-bold text-[#D71920] transition hover:bg-[#FFF5F4]"
              >
                ← Change category
              </Link>
            </div>
          </div>

          <div className="customize-layout mt-6 grid grid-cols-1 items-start gap-5 sm:mt-9 sm:gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
            <section className="customize-preview-section min-w-0 xl:sticky xl:top-6 xl:max-h-[calc(100vh-3rem)] xl:overflow-y-auto">
              <div className="customize-preview-card rounded-2xl bg-[#F5F2ED] p-3 sm:p-7">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold">Live open-book preview</p>
                    <p className="mt-1 text-[10px] text-[#77716E]">
                      {isOverlayCategory
                        ? "Back cover stays fixed. Upload your photo on the front cover, then drag or use controls below to zoom and slide."
                        : "Uploaded photos fill the cover beneath the template artwork. Drag or use controls below to zoom and slide."}
                    </p>
                    <p className="mt-1 text-[10px] text-[#77716E]">
                      A single notebook opened flat on a table
                    </p>
                  </div>
                  {category === "classic" ? (
                    <div className="flex rounded-full bg-white p-1">
                      <button
                        type="button"
                        onClick={() => setActiveCover("back")}
                        className={`rounded-full px-3 py-1.5 text-[10px] font-bold transition ${activeCover === "back" ? "bg-[#D71920] text-white" : "text-[#6E6966]"}`}
                      >
                        Edit back
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveCover("front")}
                        className={`rounded-full px-3 py-1.5 text-[10px] font-bold transition ${activeCover === "front" ? "bg-[#D71920] text-white" : "text-[#6E6966]"}`}
                      >
                        Edit front
                      </button>
                    </div>
                  ) : (
                    <span className="rounded-full bg-[#D71920] px-3 py-1.5 text-[10px] font-bold text-white">
                      Front cover photo only
                    </span>
                  )}
                </div>

                <div className="customize-preview-frame relative isolate z-0 mx-auto w-full max-w-[680px] rounded-md bg-[#c9beb0] p-[7px] shadow-[0_18px_35px_rgba(55,42,30,0.18)]">
                  {category === "classic" ? (
                    <div className="relative w-full">
                      <BookCoverSpread
                        design={{
                          templateId,
                          uploadedImage,
                          backUploadedImage,
                          coverText,
                          backCoverText,
                          frontTextColor,
                          backTextColor,
                          frontBold,
                          backBold,
                          frontItalic,
                          backItalic,
                          frontTextPosition,
                          backTextPosition,
                          frontTextSize,
                          backTextSize,
                          frontZoom,
                          backZoom,
                          frontPhotoFit,
                          backPhotoFit,
                          frontPhotoPosition,
                          backPhotoPosition,
                        }}
                        showUploadPrompts={false}
                        ariaLabel="Live open-book preview"
                        className="rounded-[3px]"
                        interactive={{
                          activeCover,
                          onSelectSide: setActiveCover,
                          onPickPhoto: (side, event) => {
                            setActiveCover(side);
                            handleUpload(event, side);
                          },
                          onRemovePhoto: (side) => {
                            setActiveCover(side);
                            removeImage(side);
                          },
                          onChangeTextPosition: (side, pos) => {
                            if (side === "front") setFrontTextPosition(pos);
                            else setBackTextPosition(pos);
                          },
                          onChangePhotoPosition: (side, pos) => {
                            if (side === "front") setFrontPhotoPosition(pos);
                            else setBackPhotoPosition(pos);
                          },
                        }}
                      />

                      {/* Back cover (Left) upload / change / remove controls */}
                      <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-20 w-[48.423%]">
                        {!backUploadedImage ? (
                          <div className="flex h-full w-full items-center justify-center px-3">
                            <label className="pointer-events-auto flex cursor-pointer flex-col items-center gap-1.5 text-center">
                              <span className="rounded-full bg-[#FFF2F0]/95 px-3 py-1 text-[10px] font-bold text-[#D71920] shadow-sm ring-1 ring-[#D71920]/15 transition hover:bg-[#FFF2F0]">
                                ＋ Upload back photo
                              </span>
                              <span className="hidden rounded bg-white/80 px-1.5 py-0.5 text-[9px] text-[#8A817A] sm:block">
                                JPG / PNG (max 5 MB) · iPhone: HEIC supported
                              </span>
                              <input
                                type="file"
                                accept={imageAccept}
                                onChange={(event) => {
                                  setActiveCover("back");
                                  handleUpload(event, "back");
                                }}
                                className="sr-only"
                              />
                            </label>
                          </div>
                        ) : (
                          <div className="pointer-events-auto absolute bottom-3 left-3 flex items-center gap-1.5">
                            <label className="cursor-pointer rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#211F1F] shadow ring-1 ring-black/10 transition hover:bg-white">
                              Change
                              <input
                                type="file"
                                accept={imageAccept}
                                onChange={(event) => {
                                  setActiveCover("back");
                                  handleUpload(event, "back");
                                }}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveCover("back");
                                removeImage("back");
                              }}
                              className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#D71920] shadow ring-1 ring-black/10 transition hover:bg-white"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Front cover (Right) upload / change / remove controls */}
                      <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-20 w-[48.423%]">
                        {!uploadedImage ? (
                          <div className="flex h-full w-full items-center justify-center px-3">
                            <label className="pointer-events-auto flex cursor-pointer flex-col items-center gap-1.5 text-center">
                              <span className="rounded-full bg-[#FFF2F0]/95 px-3 py-1 text-[10px] font-bold text-[#D71920] shadow-sm ring-1 ring-[#D71920]/15 transition hover:bg-[#FFF2F0]">
                                ＋ Upload front photo
                              </span>
                              <span className="rounded bg-white/80 px-1.5 py-0.5 text-[9px] text-[#8A817A]">
                                JPG / PNG (max 5 MB) · iPhone: HEIC supported
                              </span>
                              <input
                                type="file"
                                accept={imageAccept}
                                onChange={(event) => {
                                  setActiveCover("front");
                                  handleUpload(event, "front");
                                }}
                                className="sr-only"
                              />
                            </label>
                          </div>
                        ) : (
                          <div className="pointer-events-auto absolute bottom-3 right-3 flex items-center gap-1.5">
                            <label className="cursor-pointer rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#211F1F] shadow ring-1 ring-black/10 transition hover:bg-white">
                              Change
                              <input
                                type="file"
                                accept={imageAccept}
                                onChange={(event) => {
                                  setActiveCover("front");
                                  handleUpload(event, "front");
                                }}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveCover("front");
                                removeImage("front");
                              }}
                              className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#D71920] shadow ring-1 ring-black/10 transition hover:bg-white"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <OverlaySpreadPreview
                      template={selectedOverlayTemplate}
                      uploadedImage={uploadedImage}
                      imageAccept={imageAccept}
                      frontZoom={frontZoom}
                      frontPhotoFit={frontPhotoFit}
                      frontPhotoPosition={frontPhotoPosition}
                      interactive={true}
                      onPickFrontPhoto={(event) => handleUpload(event, "front")}
                      onRemoveFrontPhoto={() => removeImage("front")}
                      onChangeFrontPhotoPosition={setFrontPhotoPosition}
                      coverText={coverText}
                      textColor={frontTextColor}
                      textSize={frontTextSize}
                      textBold={frontBold}
                      textItalic={frontItalic}
                      textPosition={frontTextPosition}
                      onChangeTextPosition={setFrontTextPosition}
                    />
                  )}
                  <div className="pointer-events-none absolute -bottom-2 left-[3%] right-[3%] h-3 rounded-b-full bg-[#a99b8a]/70 blur-[2px]" />
                </div>

                {/* Text editor — available for every notebook category */}
                <div className="mt-5 rounded-xl border border-[#E5DDD3] bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-bold text-[#211F1F]">
                      Cover text customization
                    </p>
                    <span className="text-[10px] text-[#77716E]">
                      {category === "classic" && activeCover === "back"
                        ? "Back cover"
                        : "Front cover"}
                    </span>
                  </div>
                  <label className="mt-3 block text-[11px] font-semibold text-[#514B47]">
                    {category === "classic" && activeCover === "back"
                      ? "Back cover text"
                      : "Front cover text"}
                    <input
                      value={
                        category === "classic" && activeCover === "back"
                          ? backCoverText
                          : coverText
                      }
                      onChange={(event) => {
                        const value = event.target.value.slice(0, 32);
                        if (category === "classic" && activeCover === "back")
                          setBackCoverText(value);
                        else setCoverText(value);
                      }}
                      maxLength={32}
                      placeholder="Enter your custom text"
                      className="mt-2 h-11 w-full rounded-lg border border-[#E9E3DD] px-3 text-sm font-normal outline-none focus:border-[#D71920]"
                    />
                  </label>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        category === "classic" && activeCover === "back"
                          ? setBackBold((v) => !v)
                          : setFrontBold((v) => !v)
                      }
                      className={
                        "rounded-md border px-3 py-2 text-xs font-bold " +
                        ((
                          category === "classic" && activeCover === "back"
                            ? backBold
                            : frontBold
                        )
                          ? "border-[#D71920] bg-[#FFF0F0] text-[#D71920]"
                          : "border-[#E9E3DD]")
                      }
                    >
                      B Bold
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        category === "classic" && activeCover === "back"
                          ? setBackItalic((v) => !v)
                          : setFrontItalic((v) => !v)
                      }
                      className={
                        "rounded-md border px-3 py-2 text-xs italic " +
                        ((
                          category === "classic" && activeCover === "back"
                            ? backItalic
                            : frontItalic
                        )
                          ? "border-[#D71920] bg-[#FFF0F0] text-[#D71920]"
                          : "border-[#E9E3DD]")
                      }
                    >
                      I Italic
                    </button>
                    <label className="flex h-9 cursor-pointer items-center gap-2 rounded-md border border-[#E9E3DD] px-2 text-xs font-semibold">
                      <input
                        type="color"
                        aria-label="Text colour"
                        value={
                          category === "classic" && activeCover === "back"
                            ? backTextColor
                            : frontTextColor
                        }
                        onChange={(event) =>
                          category === "classic" && activeCover === "back"
                            ? setBackTextColor(event.target.value)
                            : setFrontTextColor(event.target.value)
                        }
                        className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
                      />
                      Text colour
                    </label>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[11px]">
                    <label className="font-semibold text-[#514B47]">
                      Text size
                    </label>
                    <span className="font-bold text-[#D71920]">
                      {category === "classic" && activeCover === "back"
                        ? backTextSize
                        : frontTextSize}
                      px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="12"
                    max="48"
                    step="1"
                    value={
                      category === "classic" && activeCover === "back"
                        ? backTextSize
                        : frontTextSize
                    }
                    onChange={(event) =>
                      category === "classic" && activeCover === "back"
                        ? setBackTextSize(Number(event.target.value))
                        : setFrontTextSize(Number(event.target.value))
                    }
                    className="mt-2 w-full accent-[#D71920]"
                    aria-label="Text size"
                  />
                  <p className="mt-2 text-[10px] text-[#77716E]">
                    Drag the text directly on the notebook preview to change its
                    position.
                  </p>
                </div>

                {/* Photo Zoom & Horizontal / Vertical Position Controls */}
                {activeHasPhoto && (
                  <div className="mt-5 rounded-xl border border-[#E5DDD3] bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#211F1F]">
                        {editingSide === "front" ? "Front" : "Back"} Photo
                        Adjustments
                      </p>
                      <div className="flex items-center gap-1.5">
                        <div className="flex rounded-lg bg-[#F5F2ED] p-0.5 text-[10px] font-bold">
                          <button
                            type="button"
                            onClick={() => updateActivePhotoFit("cover")}
                            className={`rounded-md px-2 py-1 transition ${
                              activePhotoFit === "cover"
                                ? "bg-white text-[#D71920] shadow-sm"
                                : "text-[#6E6966]"
                            }`}
                          >
                            Fill
                          </button>
                          <button
                            type="button"
                            onClick={() => updateActivePhotoFit("contain")}
                            className={`rounded-md px-2 py-1 transition ${
                              activePhotoFit === "contain"
                                ? "bg-white text-[#D71920] shadow-sm"
                                : "text-[#6E6966]"
                            }`}
                          >
                            Fit
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={resetActivePhotoFraming}
                          className="rounded-lg border border-[#E9E3DD] px-2.5 py-1 text-[10px] font-semibold text-[#514B47] transition hover:border-[#D71920] hover:text-[#D71920]"
                        >
                          Reset
                        </button>
                      </div>
                    </div>

                    {/* Zoom In / Zoom Out */}
                    <div className="mt-3.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#514B47]">
                          Zoom In / Out
                        </span>
                        <span className="font-bold text-[#D71920]">
                          {Math.round(activeZoom * 100)}%
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Zoom out photo"
                          disabled={activeZoom <= MIN_ZOOM}
                          onClick={() => updateActiveZoom(activeZoom - 0.1)}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E5DDD3] bg-[#FAF7F2] text-sm font-bold text-[#211F1F] transition hover:border-[#D71920] hover:text-[#D71920] disabled:opacity-40"
                        >
                          −
                        </button>
                        <input
                          type="range"
                          aria-label="Photo zoom"
                          min={MIN_ZOOM}
                          max={MAX_ZOOM}
                          step={ZOOM_STEP}
                          value={activeZoom}
                          onChange={(event) =>
                            updateActiveZoom(Number(event.target.value))
                          }
                          className="h-1.5 w-full cursor-pointer accent-[#D71920]"
                        />
                        <button
                          type="button"
                          aria-label="Zoom in photo"
                          disabled={activeZoom >= MAX_ZOOM}
                          onClick={() => updateActiveZoom(activeZoom + 0.1)}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E5DDD3] bg-[#FAF7F2] text-sm font-bold text-[#211F1F] transition hover:border-[#D71920] hover:text-[#D71920] disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Horizontal & Vertical Slide */}
                    <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                      <div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#514B47]">
                            Horizontal (Left ↔ Right)
                          </span>
                          <span className="font-bold text-[#211F1F]">
                            {Math.round(activePhotoPosition.x)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          aria-label="Horizontal photo position"
                          min={0}
                          max={100}
                          step={1}
                          value={activePhotoPosition.x}
                          onChange={(event) =>
                            updateActivePhotoPosition({
                              x: Number(event.target.value),
                            })
                          }
                          className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#D71920]"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#514B47]">
                            Vertical (Top ↕ Bottom)
                          </span>
                          <span className="font-bold text-[#211F1F]">
                            {Math.round(activePhotoPosition.y)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          aria-label="Vertical photo position"
                          min={0}
                          max={100}
                          step={1}
                          value={activePhotoPosition.y}
                          onChange={(event) =>
                            updateActivePhotoPosition({
                              y: Number(event.target.value),
                            })
                          }
                          className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#D71920]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <p className="mt-5 text-center text-[11px] leading-5 text-[#77716E]">
                  {isOverlayCategory
                    ? `Back cover stays fixed with the selected ${category === "birthday" ? "Special Occasions" : "Nature"} template. Click the front cover to upload or change your photo.`
                    : "Both covers are shown as one open notebook. Choose Front or Back above, then upload and adjust that page."}
                </p>
                <div
                  className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3"
                  aria-label="Product quality and custom order policies"
                >
                  <div className="flex items-start gap-3 rounded-xl border border-[#E9E3DD] bg-[#FDFBF8] p-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF5EC] text-[#27834A]"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-5 w-5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m5 12 4 4L19 6" />
                        <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#302B28]">
                        High Quality Assurance
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-[#77716E]">
                        Quality checked before dispatch.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-[#E9E3DD] bg-[#FDFBF8] p-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF2E5] text-[#B66A20]"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-5 w-5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 3 20 7v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4Z" />
                        <path d="m9 9 6 6m0-6-6 6" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#302B28]">
                        Custom Made · Non-Returnable
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-[#77716E]">
                        No return for change of mind.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-[#E9E3DD] bg-[#FDFBF8] p-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[#3569B5]"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-5 w-5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 3 3 7v5c0 5 3.8 8 9 9 5.2-1 9-4 9-9V7l-9-4Z" />
                        <path d="M8 12h8m-4-4v8" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#302B28]">
                        Defect / Damage Support
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-[#77716E]">
                        Eligible issues reviewed for remedy.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="customize-form-card min-w-0 rounded-2xl border border-[#E9E3DD] bg-white p-3 shadow-[0_8px_25px_rgba(0,0,0,0.025)] sm:p-7">
              <div className="border-b border-[#F0ECE8] pb-6">
                {category === "classic" ? (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-base font-bold">
                        01. Select Template
                      </h2>
                      <span className="rounded-full bg-[#FFF2F0] px-3 py-1 text-[10px] font-bold text-[#D71920]">
                        {BOOK_TEMPLATES.length} designs
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl border border-[#E9E3DD] bg-[#FDFBF8] p-3 sm:p-4">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A7A69]">
                          Currently selected
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#D71920] ring-1 ring-[#E9D5D1]">
                          {selectedTemplate.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAllTemplates(false)}
                        className="group mx-auto block w-full max-w-[520px] text-left"
                        aria-label={`Selected ${selectedTemplate.name}`}
                      >
                        <span className="relative block w-full overflow-hidden rounded-lg bg-white ring-1 ring-[#E8E0D7]">
                          <BookCoverSpread
                            design={{ templateId: selectedTemplate.id }}
                            ariaLabel={`${selectedTemplate.name} preview`}
                            className="transition-transform duration-300 group-hover:scale-[1.015]"
                          />
                        </span>
                      </button>
                      <p className="mt-2 text-center text-[11px] font-semibold text-[#514B47]">
                        {selectedTemplate.name}
                      </p>
                    </div>

                    <div className="mt-5">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <p className="text-xs font-bold text-[#302B28]">
                          More cover designs
                        </p>
                        <p className="text-[10px] text-[#8A817A]">
                          Swipe to explore →
                        </p>
                      </div>

                      <div
                        className={
                          showAllTemplates
                            ? "customize-template-grid grid grid-cols-2 gap-3 sm:grid-cols-3"
                            : "flex gap-3 overflow-x-auto overscroll-x-contain pb-3 snap-x snap-mandatory"
                        }
                        style={{ scrollbarWidth: "thin" }}
                      >
                        {BOOK_TEMPLATES.filter(
                          (template) => template.id !== templateId,
                        ).map((template) => (
                          <button
                            key={template.id}
                            type="button"
                            onClick={() => selectTemplate(template.id)}
                            className={`group rounded-xl border bg-white p-2 text-left transition snap-start ${showAllTemplates ? "w-full" : "w-[148px] shrink-0 sm:w-[160px]"} ${templateId === template.id ? "border-[#D71920] ring-2 ring-[#D71920]/10" : "border-[#E9E3DD] hover:border-[#D7B4A9]"}`}
                          >
                            <span className="relative block w-full overflow-hidden rounded-lg bg-[#F5F2ED]">
                              <BookCoverSpread
                                design={{ templateId: template.id }}
                                ariaLabel={template.name}
                                className="transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                            </span>
                            <span className="mt-2 flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-[#514B47]">
                                {template.name}
                              </span>
                              <span
                                className="text-xs text-[#D71920]"
                                aria-hidden="true"
                              >
                                ↗
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAllTemplates((value) => !value)}
                        className="customize-template-toggle mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#D71920] bg-white px-4 text-xs font-bold text-[#D71920] transition hover:bg-[#FFF5F4]"
                      >
                        {showAllTemplates
                          ? "Show carousel"
                          : "Browse more templates"}
                        <span aria-hidden="true">
                          {showAllTemplates ? "↑" : "→"}
                        </span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-base font-bold">
                        01. Select Template
                      </h2>
                      <span className="rounded-full bg-[#FFF2F0] px-3 py-1 text-[10px] font-bold text-[#D71920]">
                        {overlayTemplates.length} designs
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl border border-[#E9E3DD] bg-[#FDFBF8] p-3 sm:p-4">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A7A69]">
                          Currently selected
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#D71920] ring-1 ring-[#E9D5D1]">
                          {selectedOverlayTemplate.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAllTemplates(false)}
                        className="group mx-auto block w-full max-w-[520px] text-left"
                        aria-label={`Selected ${selectedOverlayTemplate.name}`}
                      >
                        <span className="relative block w-full overflow-hidden rounded-lg bg-white ring-1 ring-[#E8E0D7]">
                          <OverlaySpreadPreview
                            template={selectedOverlayTemplate}
                          />
                        </span>
                      </button>
                      <p className="mt-2 text-center text-[11px] font-semibold text-[#514B47]">
                        {selectedOverlayTemplate.name}
                      </p>
                    </div>

                    <div className="mt-5">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <p className="text-xs font-bold text-[#302B28]">
                          More cover designs
                        </p>
                        <p className="text-[10px] text-[#8A817A]">
                          Swipe to explore →
                        </p>
                      </div>

                      <div
                        className={
                          showAllTemplates
                            ? "customize-template-grid grid grid-cols-2 gap-3 sm:grid-cols-3"
                            : "flex gap-3 overflow-x-auto overscroll-x-contain pb-3 snap-x snap-mandatory"
                        }
                        style={{ scrollbarWidth: "thin" }}
                      >
                        {overlayTemplates
                          .filter(
                            (template) =>
                              template.id !== activeOverlayTemplateId,
                          )
                          .map((template) => (
                            <button
                              key={template.id}
                              type="button"
                              onClick={() => selectTemplate(template.id)}
                              className={`group rounded-xl border bg-white p-2 text-left transition snap-start ${showAllTemplates ? "w-full" : "w-[148px] shrink-0 sm:w-[160px]"} ${activeOverlayTemplateId === template.id ? "border-[#D71920] ring-2 ring-[#D71920]/10" : "border-[#E9E3DD] hover:border-[#D7B4A9]"}`}
                            >
                              <span className="relative block w-full overflow-hidden rounded-lg bg-[#F5F2ED]">
                                <OverlaySpreadPreview template={template} />
                              </span>
                              <span className="mt-2 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-[#514B47]">
                                  {template.name}
                                </span>
                                <span
                                  className="text-xs text-[#D71920]"
                                  aria-hidden="true"
                                >
                                  ↗
                                </span>
                              </span>
                            </button>
                          ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAllTemplates((value) => !value)}
                        className="customize-template-toggle mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#D71920] bg-white px-4 text-xs font-bold text-[#D71920] transition hover:bg-[#FFF5F4]"
                      >
                        {showAllTemplates
                          ? "Show carousel"
                          : "Browse more templates"}
                        <span aria-hidden="true">
                          {showAllTemplates ? "↑" : "→"}
                        </span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={resetDesign}
                className="mt-5 rounded-lg border border-[#E9E3DD] px-4 py-3 text-xs font-semibold transition hover:border-[#D71920] hover:text-[#D71920]"
              >
                ↶ Reset Design
              </button>

              <div className="pt-6">
                <h2 className="text-base font-bold">
                  02. Quantity &amp; Price
                </h2>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="page-count"
                      className="text-[11px] text-[#77716E]"
                    >
                      Page option
                    </label>
                    <select
                      id="page-count"
                      value={pages}
                      onChange={(event) => setPages(Number(event.target.value))}
                      className="mt-2 h-10 w-full rounded-lg border border-[#E9E3DD] bg-white px-3 text-sm outline-none focus:border-[#D71920]"
                    >
                      {pageOptions.map((option) => (
                        <option key={option.pages} value={option.pages}>
                          {option.pages} pages ·{" "}
                          {serverPrices[option.pages]
                            ? `₹${serverPrices[option.pages]}`
                            : "Loading price…"}
                        </option>
                      ))}
                    </select>
                    <p className="mt-2 text-[10px] text-[#77716E]">
                      Type of ruling: Single Line · Size: 29.5 × 20.5 cm
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#77716E]">
                      Quantity (minimum {MIN_ORDER_QUANTITY} books)
                    </p>
                    <div className="mt-2 inline-flex h-10 overflow-hidden rounded-lg border border-[#E9E3DD]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={quantity <= MIN_ORDER_QUANTITY}
                        onClick={() => {
                          const next = Math.max(
                            MIN_ORDER_QUANTITY,
                            quantity - 1,
                          );
                          setQuantity(next);
                          setQuantityInput(String(next));
                        }}
                        className="w-10 bg-[#F5F1ED] text-xl disabled:opacity-40"
                      >
                        −
                      </button>
                      <input
                        type="text"
                        inputMode="numeric"
                        min={MIN_ORDER_QUANTITY}
                        max={MAX_QUANTITY}
                        step={1}
                        aria-label="Notebook quantity"
                        value={quantityInput}
                        onChange={(event) => {
                          const nextValue = event.target.value;
                          if (!/^\d*$/.test(nextValue)) return;
                          setQuantityInput(nextValue);
                          if (nextValue) {
                            const parsed = Number(nextValue);
                            if (Number.isSafeInteger(parsed) && parsed > 0) {
                              setQuantity(
                                Math.min(
                                  MAX_QUANTITY,
                                  Math.max(MIN_ORDER_QUANTITY, parsed),
                                ),
                              );
                            }
                          }
                        }}
                        onBlur={() => {
                          const parsed = Number(quantityInput);
                          const next =
                            Number.isSafeInteger(parsed) && parsed > 0
                              ? Math.min(
                                  MAX_QUANTITY,
                                  Math.max(MIN_ORDER_QUANTITY, parsed),
                                )
                              : MIN_ORDER_QUANTITY;
                          setQuantity(next);
                          setQuantityInput(String(next));
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") event.currentTarget.blur();
                        }}
                        className="w-20 min-w-14 bg-white px-2 text-center text-sm font-bold outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => {
                          const next = Math.min(MAX_QUANTITY, quantity + 1);
                          setQuantity(next);
                          setQuantityInput(String(next));
                        }}
                        disabled={quantity >= MAX_QUANTITY}
                        className="w-10 bg-[#DF151D] text-xl text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap items-end justify-between gap-2 rounded-lg bg-[#F9F6F2] p-4">
                  <div>
                    <p className="text-[11px] text-[#77716E]">Total Price</p>
                    <p className="mt-1 text-[10px] text-[#77716E]">
                      All taxes included · Estimate
                    </p>
                  </div>
                  <p className="text-2xl font-bold text-[#DF151D]">
                    {unitPrice
                      ? `₹${total.toLocaleString("en-IN")}`
                      : "Loading price…"}
                  </p>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => submitDesign("cart")}
                    disabled={cartBusy || !unitPrice}
                    className="min-h-12 rounded-lg border border-[#DF151D] bg-[#FFF5F5] px-4 text-xs font-bold text-[#DF151D] transition hover:bg-[#ffe8e8]"
                  >
                    {cartBusy ? "Adding..." : "＋ Add to Cart"}
                  </button>
                  <button
                    type="button"
                    onClick={() => submitDesign("buy")}
                    disabled={!unitPrice || checkoutBusy}
                    className="min-h-12 rounded-lg border border-[#DF151D] bg-[#DF151D] px-4 text-xs font-bold text-white transition hover:bg-[#b91620]"
                  >
                    {checkoutBusy ? "Preparing..." : "Buy Now →"}
                  </button>
                </div>
                {message && (
                  <p
                    role="status"
                    className="mt-4 rounded-lg border border-[#ead8bd] bg-[#fffaf1] p-3 text-xs leading-5 text-[#514B47]"
                  >
                    {message}
                    {addedToCart && (
                      <>
                        {" "}
                        <Link href="/cart" className="font-bold text-[#DF151D]">
                          View cart →
                        </Link>
                      </>
                    )}
                  </p>
                )}
                <p className="mt-4 text-[10px] leading-5 text-[#77716E]">
                  Orders and final pricing are subject to confirmation by the
                  Dwarkadhish Paper Products team.
                </p>
              </div>
            </section>
          </div>

          <section className="mt-16">
            <h2 className="text-2xl font-bold">
              Product details that stay fixed
            </h2>
            <p className="mt-3 max-w-4xl text-sm leading-6 text-[#6E6966]">
              The cover artwork can change with each template. Ruling, size,
              page options, MRP information and the Dwarkadhish manufacturer
              block remain permanent product elements.
            </p>
            <div className="mt-7 w-full overflow-hidden">
              <Image
                src="/branding/product-label.svg"
                alt="Dwarkadhish notebook product label and fixed manufacturer details"
                width={1666}
                height={370}
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="mt-3 block h-auto w-full rounded-bl-2xl rounded-tr-2xl border border-[#DF151D] sm:rounded-bl-4xl sm:rounded-tr-4xl"
              />
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
