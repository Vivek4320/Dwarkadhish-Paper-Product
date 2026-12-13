"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignIn, useUser } from "@clerk/nextjs";
import { ChangeEvent, useEffect, useState } from "react";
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

type BookCategory = "classic" | "nature" | "cooperative";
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
    description: "Nature collection · templates coming soon",
  },
  {
    id: "cooperative",
    label: "Co-operative Company",
    description: "Company collection · templates coming soon",
  },
];

export default function CustomizeBookPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();
  const [category, setCategory] = useState<BookCategory>("classic");
  const [templateId, setTemplateId] = useState<string>(BOOK_TEMPLATES[0].id);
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
    null,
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
  const [serverPrices, setServerPrices] = useState<Record<number, number>>({});
  const [pages, setPages] = useState(176);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [addedToCart, setAddedToCart] = useState(false);
  const [cartBusy, setCartBusy] = useState(false);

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

  const selectedTemplate = getTemplate(templateId);
  const unitPrice = serverPrices[pages] ?? 0;
  const total = unitPrice * quantity;

  function selectTemplate(id: string) {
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
      if (side === "front") {
        setUploadedImage(image);
        setFrontPhotoFit("cover");
        setFrontZoom(1);
        setFrontPhotoPosition({ x: 50, y: 50 });
      } else {
        setBackUploadedImage(image);
        setBackPhotoFit("cover");
        setBackZoom(1);
        setBackPhotoPosition({ x: 50, y: 50 });
      }
      setMessage(
        `${side === "front" ? "Front" : "Back"} cover image added and fitted to fill the cover.`,
      );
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
        upload(backUploadedImage),
      ]);
      await addToCart({
        templateId,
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

  function submitDesign(action: "cart" | "buy") {
    if (action === "cart") {
      void saveToCart();
      return;
    }

    const checkoutItem = {
      category,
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
            Choose a book category, personalise the cover and set your order
            quantity.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {bookCategories.map((bookCategory) => (
              <button
                key={bookCategory.id}
                type="button"
                onClick={() => setCategory(bookCategory.id)}
                aria-pressed={category === bookCategory.id}
                className={`rounded-xl border p-4 text-left transition ${
                  category === bookCategory.id
                    ? "border-[#D71920] bg-[#FFF5F4] ring-2 ring-[#D71920]/10"
                    : "border-[#E9E3DD] bg-white hover:border-[#D7B4A9]"
                }`}
              >
                <span className="block text-sm font-bold">
                  {bookCategory.label}
                </span>
                <span className="mt-1 block text-[11px] leading-5 text-[#77716E]">
                  {bookCategory.description}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="customize-layout mt-9 grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
          <section className="customize-preview-section xl:sticky xl:top-6">
            <div className="customize-preview-card rounded-2xl bg-[#F5F2ED] p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">Live open-book preview</p>
                  <p className="mt-1 text-[10px] text-[#77716E]">
                    Uploaded photos fill the cover beneath the template artwork.
                    Drag to adjust framing.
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
                {category === "classic" ? (
                  <>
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
                      showUploadPrompts={true}
                      ariaLabel="Live open-book preview"
                      className="rounded-[3px]"
                      interactive={{
                        activeCover,
                        onSelectSide: setActiveCover,
                        onPickPhoto: (side, event) => {
                          setActiveCover(side);
                          handleUpload(event, side);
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
                  </>
                ) : (
                  <div className="relative grid aspect-[1.44] w-full grid-cols-2 overflow-hidden rounded-[3px] bg-white shadow-inner">
                    <div
                      className="relative flex items-center justify-center overflow-hidden border-r border-[#d8d0c8]"
                      style={{
                        backgroundColor: backCoverColor,
                        backgroundImage: backUploadedImage
                          ? `url(${backUploadedImage})`
                          : undefined,
                        backgroundPosition: "center",
                        backgroundSize:
                          backPhotoFit === "cover" ? "cover" : "contain",
                      }}
                    >
                      {backCoverText && (
                        <span
                          className="absolute z-10 max-w-[80%] -translate-x-1/2 -translate-y-1/2 text-center"
                          style={{
                            left: `${backTextPosition.x}%`,
                            top: `${backTextPosition.y}%`,
                            color: backTextColor,
                            fontSize: `${Math.max(8, backTextSize / 3)}px`,
                            fontWeight: backBold ? 700 : 400,
                            fontStyle: backItalic ? "italic" : "normal",
                          }}
                        >
                          {backCoverText}
                        </span>
                      )}
                      {!backUploadedImage && !backCoverText && (
                        <span className="text-[10px] text-[#9b9289]">
                          Back cover
                        </span>
                      )}
                    </div>
                    <div
                      className="relative flex items-center justify-center overflow-hidden"
                      style={{
                        backgroundColor: coverColor,
                        backgroundImage: uploadedImage
                          ? `url(${uploadedImage})`
                          : undefined,
                        backgroundPosition: "center",
                        backgroundSize:
                          frontPhotoFit === "cover" ? "cover" : "contain",
                      }}
                    >
                      {coverText && (
                        <span
                          className="absolute z-10 max-w-[80%] -translate-x-1/2 -translate-y-1/2 text-center"
                          style={{
                            left: `${frontTextPosition.x}%`,
                            top: `${frontTextPosition.y}%`,
                            color: frontTextColor,
                            fontSize: `${Math.max(8, frontTextSize / 3)}px`,
                            fontWeight: frontBold ? 700 : 400,
                            fontStyle: frontItalic ? "italic" : "normal",
                          }}
                        >
                          {coverText}
                        </span>
                      )}
                      {!uploadedImage && !coverText && (
                        <span className="text-[10px] text-[#9b9289]">
                          Front cover
                        </span>
                      )}
                    </div>
                  </div>
                )}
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
              {category === "classic" ? (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-base font-bold">01. Select Template</h2>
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
                <div className="rounded-xl border border-dashed border-[#D5C9C1] bg-[#FDFBF9] p-6">
                  <p className="text-sm font-bold">
                    {bookCategories.find((item) => item.id === category)?.label}{" "}
                    cover editor
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#77716E]">
                    Category selected. Cover templates for this collection will
                    be added later. You can still upload photos, add cover text
                    and prepare your notebook design below.
                  </p>
                </div>
              )}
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#514B47]">
                    {activeCover === "front" ? "Front" : "Back"} photo fit
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (activeCover === "front") {
                          setFrontPhotoFit("cover");
                          setFrontZoom((z) => Math.max(1, z));
                          setFrontPhotoPosition({ x: 50, y: 50 });
                        } else {
                          setBackPhotoFit("cover");
                          setBackZoom((z) => Math.max(1, z));
                          setBackPhotoPosition({ x: 50, y: 50 });
                        }
                      }}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-bold transition ${
                        (activeCover === "front"
                          ? frontPhotoFit
                          : backPhotoFit) === "cover"
                          ? "border-[#D71920] bg-[#FFF0F0] text-[#D71920]"
                          : "border-[#E9E3DD] bg-white text-[#514B47]"
                      }`}
                    >
                      Fill Cover
                    </button>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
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
                  min={
                    (activeCover === "front" ? frontPhotoFit : backPhotoFit) ===
                    "cover"
                      ? "1"
                      : "0.5"
                  }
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
                {(activeCover === "front"
                  ? uploadedImage
                  : backUploadedImage) && (
                  <button
                    type="button"
                    onClick={() =>
                      activeCover === "front"
                        ? setFrontPhotoPosition({ x: 50, y: 50 })
                        : setBackPhotoPosition({ x: 50, y: 50 })
                    }
                    className="mt-2 text-[11px] font-semibold text-[#D71920] underline"
                  >
                    Center {activeCover} photo
                  </button>
                )}
                <p className="mt-2 text-[10px] text-[#77716E]">
                  Fill Cover resizes your photo to cover the entire page with no
                  gaps. Drag the photo on the preview to adjust framing.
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
                      onClick={() =>
                        setQuantity((value) =>
                          Math.max(MIN_ORDER_QUANTITY, value - 1),
                        )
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
                        setQuantity((value) =>
                          Math.min(MAX_QUANTITY, value + 1),
                        )
                      }
                      disabled={quantity >= MAX_QUANTITY}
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
                  disabled={!unitPrice}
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
                  <dd className="inline">176 </dd>
                </div>
                <div>
                  <dt className="inline font-semibold">M.R.P.: </dt>
                  <dd className="inline">
                    {pageOptions
                      .map((option) => `₹${serverPrices[option.pages] ?? "…"}`)
                      .join(" · ")}
                  </dd>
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
