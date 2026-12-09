"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { SignIn, useUser } from "@clerk/nextjs";
import { ChangeEvent, useRef, useState } from "react";
import AuthLoading from "./AuthLoading";
import { addToCart, uploadPhoto } from "../lib/cart-client";
import { prepareImage } from "../lib/image-client";

const templates = [
  {
    id: "1",
    name: "Template 1",
    image: "/Templates/Template-1.png",
    overlay: "/Templates/Template-1-overlay.png",
    spine: { start: 47.1, end: 52.8 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "2",
    name: "Template 2",
    image: "/Templates/Template-2.png",
    overlay: "/Templates/Template-2-overlay.png",
    spine: { start: 48.0, end: 51.8 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "5",
    name: "Template 3",
    image: "/Templates/Template-5.png",
    overlay: "/Templates/Template-6-overlay.svg",
    spine: { start: 48.4, end: 52.3 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "6",
    name: "Template 4",
    image: "/Templates/Template-6.svg",
    overlay: "/Templates/Template-6-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "7",
    name: "Template 5",
    image: "/Templates/Template-7.svg",
    overlay: "/Templates/Template-7-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "9",
    name: "Template 6",
    image: "/Templates/Template-9.svg",
    overlay: "/Templates/Template-9-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "10",
    name: "Template 7",
    image: "/Templates/Template-10.svg",
    overlay: "/Templates/Template-10-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "11",
    name: "Template 8",
    image: "/Templates/Template-11.svg",
    overlay: "/Templates/Template-11-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "12",
    name: "Template 9",
    image: "/Templates/Template-12.svg",
    overlay: "/Templates/Template-12-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "13",
    name: "Template 10",
    image: "/Templates/Template-13.svg",
    overlay: "/Templates/Template-13-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
] as const;

const pageOptions = [
  { pages: 200, price: 90 },
  { pages: 184, price: 84 },
  { pages: 160, price: 78 },
  { pages: 144, price: 72 },
  { pages: 104, price: 48 },
];

type PhotoSlotProps = {
  /** Horizontal extent of this cover inside the spread, in % of its width. */
  bounds: { left: number; width: number };
  src: string | null;
  zoom: number;
  side: "front" | "back";
  onPick: (event: ChangeEvent<HTMLInputElement>) => void;
};

/**
 * One full cover (back or front). The photo fills the whole cover and is
 * clipped to it. The template's artwork is drawn above it as a transparent-
 * centre overlay, so the photo never covers the design at any zoom level.
 */
function PhotoSlot({ bounds, src, zoom, side, onPick }: PhotoSlotProps) {
  const label = side === "front" ? "front" : "back";
  return (
    <div
      className="absolute inset-y-0 z-10 overflow-hidden"
      style={{ left: `${bounds.left}%`, width: `${bounds.width}%` }}
    >
      {src ? (
        <img
          src={src}
          alt={`${label} cover photo`}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ transform: `scale(${zoom})` }}
        />
      ) : (
        <label className="absolute inset-0 flex cursor-pointer items-center justify-center">
          <span className="flex flex-col items-center gap-1 rounded-lg border-2 border-dashed border-[#bdb7b1] bg-white/90 px-4 py-5 text-[#77716E] sm:px-8 sm:py-8">
            <span className="text-2xl leading-none sm:text-3xl">↑</span>
            <span className="text-[9px] font-semibold sm:text-xs">
              Upload {label} cover photo
            </span>
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onPick}
            className="sr-only"
          />
        </label>
      )}
    </div>
  );
}

export default function CustomizeBookPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();
  const [templateId, setTemplateId] = useState<string>("1");
  const [showAllTemplates, setShowAllTemplates] = useState(false);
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
  const [frontTextPosition, setFrontTextPosition] = useState({ x: 75, y: 48 });
  const [backTextPosition, setBackTextPosition] = useState({ x: 23, y: 48 });
  const dragSide = useRef<"front" | "back" | null>(null);
  const [backUploadedImage, setBackUploadedImage] = useState<string | null>(
    null,
  );
  const [frontZoom, setFrontZoom] = useState(1);
  const [backZoom, setBackZoom] = useState(1);
  const [activeCover, setActiveCover] = useState<"front" | "back">("front");
  const [quantity, setQuantity] = useState(1);
  const [pages, setPages] = useState(200);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [addedToCart, setAddedToCart] = useState(false);
  const [cartBusy, setCartBusy] = useState(false);

  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <AuthLoading label="Checking your account..." />
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F5F1] px-4 py-12">
        <section className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-lg sm:p-8">
          <h1 className="text-2xl font-bold text-[#211F1F]">
            Login to customise your book
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#77716E]">
            Please sign in to design your notebook, save it to your cart and
            track your orders.
          </p>
          <div className="mt-6 flex justify-center">
            <SignIn routing="hash" />
          </div>
          <Link
            href="/"
            className="mt-5 inline-block text-xs font-semibold text-[#D71920]"
          >
            ← Back to Home
          </Link>
        </section>
      </main>
    );
  }

  const selectedTemplate =
    templates.find((item) => item.id === templateId) ?? templates[0];
  const unitPrice =
    pageOptions.find((item) => item.pages === pages)?.price ?? 90;
  const total = unitPrice * quantity;

  function selectTemplate(id: string) {
    const template = templates.find((item) => item.id === id);
    if (!template) return;
    setTemplateId(id);
    setCoverColor(template.color);
    const nextText = template.text;
    if (activeCover === "front") {
      setCoverColor(template.color);
      setCoverText(nextText);
    } else {
      setBackCoverColor(template.color);
      setBackCoverText(nextText);
    }
    setMessage("");
  }

  function handleUpload(
    event: ChangeEvent<HTMLInputElement>,
    side: "front" | "back",
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Please choose a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("The selected image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = typeof reader.result === "string" ? reader.result : null;
      if (side === "front") setUploadedImage(image);
      else setBackUploadedImage(image);
      setMessage(`${side === "front" ? "Front" : "Back"} cover image added.`);
    };
    reader.readAsDataURL(file);
    // Clear the input so picking the same file again (e.g. after removing it)
    // still fires a change event.
    event.target.value = "";
  }

  function removeImage(side: "front" | "back") {
    if (side === "front") {
      setUploadedImage(null);
      setFrontZoom(1);
    } else {
      setBackUploadedImage(null);
      setBackZoom(1);
    }
    setMessage(`${side === "front" ? "Front" : "Back"} cover image removed.`);
  }

  function resetDesign() {
    setTemplateId("1");
    setCoverColor(templates[0].color);
    setCoverText("");
    setBackCoverColor("#FFFFFF");
    setBackCoverText("");
    setFrontTextColor("#FFFFFF");
    setBackTextColor("#FFFFFF");
    setFrontBold(true);
    setBackBold(true);
    setFrontItalic(false);
    setBackItalic(false);
    setFrontTextPosition({ x: 75, y: 48 });
    setBackTextPosition({ x: 23, y: 48 });
    setBackUploadedImage(null);
    setFrontZoom(1);
    setBackZoom(1);
    setActiveCover("front");
    setQuantity(1);
    setPages(200);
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
        upload(backUploadedImage),
      ]);
      await addToCart({
        templateId,
        pages,
        quantity,
        frontPhotoId,
        backPhotoId,
        design: {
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

  function submitDesign(action: "cart" | "buy") {
    if (action === "cart") {
      void saveToCart();
      return;
    }

    const checkoutItem = {
      templateId,
      templateName: selectedTemplate.name,
      coverColor,
      coverText,
      uploadedImage,
      backCoverColor,
      backCoverText,
      backUploadedImage,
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
      pages,
      quantity,
      unitPrice,
      total,
    };
    sessionStorage.setItem(
      "dwarkadhish-checkout-item",
      JSON.stringify(checkoutItem),
    );
    router.push("/checkout");
  }

  return (
    <main className="customize-page min-h-screen overflow-hidden bg-white font-[Arial,Helvetica,sans-serif] text-[#211F1F]">
      <div className="border-b border-[#E9E3DD] bg-white px-5 py-4 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-[#E9E3DD] px-4 py-2.5 text-sm font-semibold text-[#211F1F] transition hover:border-[#D71920] hover:text-[#D71920]"
          >
            <span aria-hidden="true">←</span> Back to Home
          </Link>
        </div>
      </div>

      <div className="customize-content mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-8 lg:px-10">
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
          <h1 className="text-3xl font-bold tracking-tight sm:text-[38px]">
            Customise your notebook
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#6E6966] sm:text-[15px]">
            Choose a cover template, adjust quantity, and keep product
            specifications consistent across every design.
          </p>
        </div>

        <div className="customize-layout mt-9 grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
          <section className="customize-preview-section xl:sticky xl:top-6">
            <div className="customize-preview-card rounded-2xl bg-[#F5F2ED] p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">Live open-book preview</p>
                  <p className="mt-1 text-[10px] text-[#77716E]">
                    Your photo fills the whole cover. Zoom from 100% (default)
                    up to 250%; the template design always stays on top.
                  </p>
                  <p className="mt-1 text-[10px] text-[#77716E]">
                    A single notebook opened flat on a table
                  </p>
                </div>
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
              </div>

              <div className="customize-preview-frame relative mx-auto w-full max-w-[680px] rounded-md bg-[#c9beb0] p-[7px] shadow-[0_18px_35px_rgba(55,42,30,0.18)]">
                <div
                  className="relative flex overflow-hidden rounded-[3px]"
                  style={{
                    aspectRatio: "1.44 / 1",
                    backgroundColor: "#ffffff",
                    backgroundImage:
                      Number(selectedTemplate.id) >= 5
                        ? "none"
                        : `url("${selectedTemplate.image}")`,
                    backgroundSize: "100% 100%",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                  }}
                  onPointerMove={(event) => {
                    if (!dragSide.current) return;
                    const rect = event.currentTarget.getBoundingClientRect();
                    const py = Math.min(
                      94,
                      Math.max(
                        6,
                        ((event.clientY - rect.top) / rect.height) * 100,
                      ),
                    );
                    if (dragSide.current === "front") {
                      const left =
                        rect.left +
                        (rect.width * selectedTemplate.spine.end) / 100;
                      const width =
                        (rect.width * (100 - selectedTemplate.spine.end)) / 100;
                      const x = ((event.clientX - left) / width) * 100;
                      setFrontTextPosition({
                        x: Math.min(94, Math.max(6, x)),
                        y: py,
                      });
                    } else {
                      const width =
                        (rect.width * selectedTemplate.spine.start) / 100;
                      const x = ((event.clientX - rect.left) / width) * 100;
                      setBackTextPosition({
                        x: Math.min(94, Math.max(6, x)),
                        y: py,
                      });
                    }
                  }}
                  onPointerUp={() => {
                    dragSide.current = null;
                  }}
                  onPointerCancel={() => {
                    dragSide.current = null;
                  }}
                >
                  <div
                    className={`pointer-events-none relative z-40 min-w-0 flex-1 overflow-hidden transition-shadow ${activeCover === "back" ? "ring-2 ring-inset ring-[#D71920]" : ""}`}
                  ></div>

                  <div className="relative z-30 w-[10px] shrink-0 bg-gradient-to-r from-[#6f6255] via-[#e6ddd0] to-[#746759] shadow-[0_0_9px_rgba(0,0,0,0.28)] sm:w-[14px]">
                    <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-black/20" />
                  </div>

                  <div
                    className={`pointer-events-none relative z-40 min-w-0 flex-1 overflow-hidden transition-shadow ${activeCover === "front" ? "ring-2 ring-inset ring-[#D71920]" : ""}`}
                  ></div>

                  <PhotoSlot
                    side="back"
                    bounds={{ left: 0, width: selectedTemplate.spine.start }}
                    src={backUploadedImage}
                    zoom={backZoom}
                    onPick={(event) => {
                      setActiveCover("back");
                      handleUpload(event, "back");
                    }}
                  />
                  <PhotoSlot
                    side="front"
                    bounds={{
                      left: selectedTemplate.spine.end,
                      width: 100 - selectedTemplate.spine.end,
                    }}
                    src={uploadedImage}
                    zoom={frontZoom}
                    onPick={(event) => {
                      setActiveCover("front");
                      handleUpload(event, "front");
                    }}
                  />

                  {backCoverText && (
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 z-[24] overflow-hidden"
                      style={{ width: selectedTemplate.spine.start + "%" }}
                    >
                      <span
                        onPointerDown={(event) => {
                          event.preventDefault();
                          dragSide.current = "back";
                        }}
                        className={
                          "pointer-events-auto absolute max-w-[88%] -translate-x-1/2 -translate-y-1/2 cursor-move touch-none select-none break-words text-center " +
                          (backBold ? "font-extrabold " : "font-medium ") +
                          (backItalic ? "italic" : "")
                        }
                        style={{
                          left: backTextPosition.x + "%",
                          top: backTextPosition.y + "%",
                          color: backTextColor,
                          fontSize: backTextSize + "px",
                        }}
                      >
                        {backCoverText}
                      </span>
                    </div>
                  )}
                  {coverText && (
                    <div
                      className="pointer-events-none absolute inset-y-0 z-[24] overflow-hidden"
                      style={{
                        left: selectedTemplate.spine.end + "%",
                        width: 100 - selectedTemplate.spine.end + "%",
                      }}
                    >
                      <span
                        onPointerDown={(event) => {
                          event.preventDefault();
                          dragSide.current = "front";
                        }}
                        className={
                          "pointer-events-auto absolute max-w-[88%] -translate-x-1/2 -translate-y-1/2 cursor-move touch-none select-none break-words text-center " +
                          (frontBold ? "font-extrabold " : "font-medium ") +
                          (frontItalic ? "italic" : "")
                        }
                        style={{
                          left: frontTextPosition.x + "%",
                          top: frontTextPosition.y + "%",
                          color: frontTextColor,
                          fontSize: frontTextSize + "px",
                        }}
                      >
                        {coverText}
                      </span>
                    </div>
                  )}

                  {/* Template artwork above the photos: transparent centre. */}
                  <img
                    src={selectedTemplate.overlay}
                    alt=""
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-20 h-full w-full ${Number(selectedTemplate.id) >= 5 ? "mix-blend-multiply" : ""}`}
                  />

                  {/* Fixed branding on every template (may sit over the art). */}
                  <img
                    src="/branding/product-label.png"
                    alt="Type of ruling, size, pages and M.R.P."
                    className="pointer-events-none absolute z-[25] h-auto"
                    style={{
                      width: `${selectedTemplate.spine.start}%`,
                      left: 0,
                      bottom: "3%",
                    }}
                  />
                  <img
                    src="/branding/warrior-logo.png"
                    alt="Warrior"
                    className="pointer-events-none absolute right-[3%] top-[3.5%] z-[25] h-auto w-[11%]"
                  />
                </div>
                <div className="pointer-events-none absolute -bottom-2 left-[3%] right-[3%] h-3 rounded-b-full bg-[#a99b8a]/70 blur-[2px]" />
              </div>

              <p className="mt-5 text-center text-[11px] leading-5 text-[#77716E]">
                Both covers are shown as one open notebook. Choose Front or Back
                above, then upload and adjust that page.
              </p>
            </div>
          </section>

          <section className="customize-form-card rounded-2xl border border-[#E9E3DD] bg-white p-5 shadow-[0_8px_25px_rgba(0,0,0,0.025)] sm:p-7">
            <div className="border-b border-[#F0ECE8] pb-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold">01. Select Template</h2>
                <span className="rounded-full bg-[#FFF2F0] px-3 py-1 text-[10px] font-bold text-[#D71920]">
                  {templates.length} designs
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
                  <span
                    className="relative block w-full overflow-hidden rounded-lg bg-white ring-1 ring-[#E8E0D7]"
                    style={{ aspectRatio: "1.44 / 1" }}
                  >
                    <Image
                      src={selectedTemplate.image}
                      alt={selectedTemplate.name + " preview"}
                      fill
                      priority
                      sizes="(max-width: 640px) 90vw, 520px"
                      className="object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                    />
                    {/* Keep the selected-design thumbnail clean: hide baked-in
                        manufacturer marks here only. The live notebook preview
                        on the left keeps its full branded artwork. */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-[2%] top-[2%] z-10 h-[9%] w-[17%] bg-white"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-[2%] left-[1.5%] z-10 h-[10%] w-[47%] bg-white"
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
                      ? "grid grid-cols-2 gap-3 sm:grid-cols-3"
                      : "flex gap-3 overflow-x-auto overscroll-x-contain pb-3 snap-x snap-mandatory"
                  }
                  style={{ scrollbarWidth: "thin" }}
                >
                  {(showAllTemplates
                    ? templates.filter((template) => template.id !== templateId)
                    : templates.filter((template) => template.id !== templateId)
                  ).map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => selectTemplate(template.id)}
                      className={`group rounded-xl border bg-white p-2 text-left transition snap-start ${showAllTemplates ? "w-full" : "w-[148px] shrink-0 sm:w-[160px]"} ${templateId === template.id ? "border-[#D71920] ring-2 ring-[#D71920]/10" : "border-[#E9E3DD] hover:border-[#D7B4A9]"}`}
                    >
                      <span
                        className="relative block w-full overflow-hidden rounded-lg bg-[#F5F2ED]"
                        style={{ aspectRatio: "1.12 / 1" }}
                      >
                        <Image
                          src={template.image}
                          alt={template.name}
                          fill
                          sizes="160px"
                          className="object-contain transition-transform duration-300 group-hover:scale-[1.04]"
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
                  className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#D71920] bg-white px-4 text-xs font-bold text-[#D71920] transition hover:bg-[#FFF5F4]"
                >
                  {showAllTemplates ? "Show carousel" : "Browse more templates"}
                  <span aria-hidden="true">{showAllTemplates ? "↑" : "→"}</span>
                </button>
              </div>
            </div>

            <div className="border-b border-[#F0ECE8] py-6">
              <h2 className="text-base font-bold">02. Add Your Photo / Logo</h2>
              <p className="mt-2 text-[11px] text-[#77716E]">
                Upload an image to personalise your cover.
              </p>
              <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-[#D5C9C1] bg-[#FDFBF9] p-4 transition hover:border-[#D71920]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFF0F0] text-2xl text-[#DF151D]">
                  ↑
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold">
                    Upload Photo / Logo
                  </span>
                  <span className="mt-1 block text-[10px] text-[#77716E]">
                    JPG, PNG or WEBP · Max 5 MB
                  </span>
                </span>
                <span className="rounded-md border border-[#E9E3DD] px-3 py-2 text-[10px]">
                  Browse
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => handleUpload(event, activeCover)}
                  className="sr-only"
                />
              </label>
              {(activeCover === "front"
                ? uploadedImage
                : backUploadedImage) && (
                <button
                  type="button"
                  onClick={() => removeImage(activeCover)}
                  className="mt-2 text-xs font-semibold text-[#D71920]"
                >
                  Remove uploaded image ({activeCover} cover)
                </button>
              )}
            </div>

            <div className="border-b border-[#F0ECE8] py-6">
              <h2 className="text-base font-bold">03. Additional Options</h2>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCover("front")}
                  className={`rounded-lg px-4 py-2 text-xs font-bold ${activeCover === "front" ? "bg-[#D71920] text-white" : "bg-[#F5F2ED] text-[#514B47]"}`}
                >
                  Front cover
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCover("back")}
                  className={`rounded-lg px-4 py-2 text-xs font-bold ${activeCover === "back" ? "bg-[#D71920] text-white" : "bg-[#F5F2ED] text-[#514B47]"}`}
                >
                  Back cover
                </button>
              </div>
              <label className="mt-4 block text-xs font-medium text-[#514B47]">
                {activeCover === "front"
                  ? "Front cover text"
                  : "Back cover text"}
              </label>
              <input
                value={activeCover === "front" ? coverText : backCoverText}
                onChange={(event) =>
                  activeCover === "front"
                    ? setCoverText(event.target.value.slice(0, 32))
                    : setBackCoverText(event.target.value.slice(0, 32))
                }
                maxLength={32}
                placeholder="Enter text for this cover"
                className="mt-2 h-11 w-full rounded-lg border border-[#E9E3DD] px-3 text-sm outline-none transition focus:border-[#D71920]"
              />
              <div className="mt-4 rounded-lg border border-[#E9E3DD] bg-[#FDFBF9] p-4">
                <p className="text-xs font-bold text-[#514B47]">
                  Text styling &amp; placement
                </p>
                <p className="mt-1 text-[10px] text-[#77716E]">
                  Choose a text colour and style, then drag the text directly on
                  the book preview.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      activeCover === "front"
                        ? setFrontBold((v) => !v)
                        : setBackBold((v) => !v)
                    }
                    className={
                      "rounded-md border px-3 py-2 text-xs font-bold " +
                      ((activeCover === "front" ? frontBold : backBold)
                        ? "border-[#D71920] bg-[#FFF0F0] text-[#D71920]"
                        : "border-[#E9E3DD]")
                    }
                  >
                    B Bold
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      activeCover === "front"
                        ? setFrontItalic((v) => !v)
                        : setBackItalic((v) => !v)
                    }
                    className={
                      "rounded-md border px-3 py-2 text-xs italic " +
                      ((activeCover === "front" ? frontItalic : backItalic)
                        ? "border-[#D71920] bg-[#FFF0F0] text-[#D71920]"
                        : "border-[#E9E3DD]")
                    }
                  >
                    I Italic
                  </button>
                </div>
                <p className="mt-4 text-[11px] font-medium text-[#514B47]">
                  Text colour
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {[
                    "#D20D13",
                    "#F7E8C8",
                    "#B90E16",
                    "#20395F",
                    "#282828",
                    "#F4F0E8",
                  ].map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={"Set text colour " + color}
                      onClick={() =>
                        activeCover === "front"
                          ? setFrontTextColor(color)
                          : setBackTextColor(color)
                      }
                      className={
                        "h-8 w-8 rounded-full border-2 " +
                        ((activeCover === "front"
                          ? frontTextColor
                          : backTextColor) === color
                          ? "border-[#D71920] ring-2 ring-[#D71920]/20"
                          : "border-white shadow")
                      }
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  <label className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#E9E3DD] bg-white px-3 text-xs font-semibold text-[#514B47] shadow-sm transition hover:border-[#D71920]">
                    <input
                      type="color"
                      aria-label="Choose custom text colour"
                      value={
                        activeCover === "front" ? frontTextColor : backTextColor
                      }
                      onChange={(event) =>
                        activeCover === "front"
                          ? setFrontTextColor(event.target.value)
                          : setBackTextColor(event.target.value)
                      }
                      className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent p-0"
                    />
                    <span>Custom colour</span>
                  </label>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between gap-3">
                  <label className="text-[11px] font-medium text-[#514B47]">
                    Text size
                  </label>
                  <span className="text-xs font-bold text-[#D71920]">
                    {activeCover === "front" ? frontTextSize : backTextSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min="12"
                  max="48"
                  step="1"
                  value={activeCover === "front" ? frontTextSize : backTextSize}
                  onChange={(event) =>
                    activeCover === "front"
                      ? setFrontTextSize(Number(event.target.value))
                      : setBackTextSize(Number(event.target.value))
                  }
                  className="mt-3 w-full accent-[#D71920]"
                  aria-label="Text size"
                />
              </div>

              <div className="mt-5 rounded-lg bg-[#F9F6F2] p-4">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="photo-zoom"
                    className="text-xs font-semibold text-[#514B47]"
                  >
                    Adjust {activeCover === "front" ? "front" : "back"} cover
                    photo size
                  </label>
                  <span className="text-xs font-bold text-[#D71920]">
                    {Math.round(
                      (activeCover === "front" ? frontZoom : backZoom) * 100,
                    )}
                    %
                  </span>
                </div>
                <input
                  id="photo-zoom"
                  type="range"
                  min="1"
                  max="2.5"
                  step="0.05"
                  value={activeCover === "front" ? frontZoom : backZoom}
                  onChange={(event) =>
                    activeCover === "front"
                      ? setFrontZoom(Number(event.target.value))
                      : setBackZoom(Number(event.target.value))
                  }
                  className="mt-3 w-full accent-[#D71920]"
                />
                <p className="mt-1 text-[10px] text-[#77716E]">
                  Each cover has its own full-page photo. Upload a different
                  image for the front and back, then adjust each image size
                  separately.
                </p>
              </div>
              <button
                type="button"
                onClick={resetDesign}
                className="mt-5 rounded-lg border border-[#E9E3DD] px-4 py-3 text-xs font-semibold transition hover:border-[#D71920] hover:text-[#D71920]"
              >
                ↶ Reset Design
              </button>
            </div>

            <div className="pt-6">
              <h2 className="text-base font-bold">04. Quantity &amp; Price</h2>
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
                        {option.pages} pages · ₹{option.price}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-[10px] text-[#77716E]">
                    Type of ruling: Single Line · Size: 29.5 × 20.5 cm
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#77716E]">Quantity</p>
                  <div className="mt-2 inline-flex h-10 overflow-hidden rounded-lg border border-[#E9E3DD]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      onClick={() =>
                        setQuantity((value) => Math.max(1, value - 1))
                      }
                      className="w-10 bg-[#F5F1ED] text-xl disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="flex min-w-14 items-center justify-center px-3 text-sm font-bold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() =>
                        setQuantity((value) => Math.min(999, value + 1))
                      }
                      className="w-10 bg-[#DF151D] text-xl text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex items-end justify-between rounded-lg bg-[#F9F6F2] p-4">
                <div>
                  <p className="text-[11px] text-[#77716E]">Total Price</p>
                  <p className="mt-1 text-[10px] text-[#77716E]">
                    All taxes included · Estimate
                  </p>
                </div>
                <p className="text-2xl font-bold text-[#DF151D]">
                  ₹{total.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => submitDesign("cart")}
                  disabled={cartBusy}
                  className="min-h-12 rounded-lg border border-[#DF151D] bg-[#FFF5F5] px-4 text-xs font-bold text-[#DF151D] transition hover:bg-[#ffe8e8]"
                >
                  {cartBusy ? "Adding..." : "＋ Add to Cart"}
                </button>
                <button
                  type="button"
                  onClick={() => submitDesign("buy")}
                  className="min-h-12 rounded-lg border border-[#DF151D] bg-[#DF151D] px-4 text-xs font-bold text-white transition hover:bg-[#b91620]"
                >
                  Buy Now →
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
            The cover artwork can change with each template. Ruling, size, page
            options, MRP information and the Dwarkadhish manufacturer block
            remain permanent product elements.
          </p>
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="rounded-lg bg-[#F5F2ED] p-5 sm:p-7">
              <p className="text-[10px] font-bold tracking-widest text-[#D9252B]">
                PERMANENT SPECIFICATIONS
              </p>
              <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="inline font-semibold">Type of Ruling: </dt>
                  <dd className="inline">Single Line</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Size: </dt>
                  <dd className="inline">29.5 × 20.5 cm</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Pages: </dt>
                  <dd className="inline">200 · 184 · 160 · 144 · 104</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">M.R.P.: </dt>
                  <dd className="inline">₹90 · ₹84 · ₹78 · ₹72 · ₹48</dd>
                </div>
              </dl>
              <p className="mt-4 text-[10px] text-[#6E6966]">
                (Including index &amp; title) · (Inclusive of all taxes)
              </p>
            </div>
            <div className="rounded-lg border border-[#E5DED4] p-5">
              <p className="text-[9px] text-[#6E6966]">A Quality Product By</p>
              <p className="mt-1 text-sm font-bold text-[#D9252B]">
                DWARKADHISH
              </p>
              <p className="text-[10px] font-semibold">PAPER PRODUCTS</p>
              <p className="mt-2 text-[10px]">
                Jamnagar, Gujarat, India - 361 006
              </p>
              <p className="mt-1 text-[10px]">Call us on: +91 9918345499</p>
              <p className="mt-3 text-[9px] font-semibold tracking-wider text-[#6E6966]">
                QUALITY · TRUST · MADE WITH CARE
              </p>
            </div>
          </div>
        </section>
      </div>

      <footer className="bg-[#211F1F] px-5 py-12 text-white sm:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="text-xl font-bold sm:text-2xl">
            DWARKADHISH PAPER PRODUCTS
          </p>
          <p className="mt-3 text-sm font-semibold text-[#D4A84A]">
            Give more than expected.
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#C7C2BA]">
            Custom notebook covers with fixed product specifications and
            manufacturer details, designed for a consistent product.
          </p>
          <p className="mt-8 text-[10px] font-semibold tracking-widest text-[#D4A84A]">
            CUSTOM NOTEBOOKS · TEMPLATE SELECTION · BULK ORDERS
          </p>
          <div className="mt-8 flex flex-wrap gap-5 text-xs text-white/70">
            <Link href="/">Home</Link>
            <Link href="/products">Products</Link>
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
