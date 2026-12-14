import type { CartDesign } from "../lib/cart-design";
import BookCoverSpread from "./BookCoverSpread";
import NatureBookCoverSpread from "./NatureBookCoverSpread";

type Props = {
  templateId: string;
  frontPhotoUrl: string | null;
  backPhotoUrl: string | null;
  design: CartDesign;
};

/** Read-only picture of a designed notebook (back | spine | front). */
export default function BookThumb({
  templateId,
  frontPhotoUrl,
  backPhotoUrl,
  design,
}: Props) {
  if (design.category === "nature") {
    return (
      <NatureBookCoverSpread
        templateId={templateId}
        uploadedImage={frontPhotoUrl}
      />
    );
  }

  if (design.category !== "classic") {
    return (
      <div className="relative grid aspect-[1.44] w-full grid-cols-2 overflow-hidden rounded-md bg-white shadow-inner">
        <div
          className="relative flex items-center justify-center overflow-hidden border-r border-[#d8d0c8]"
          style={{
            backgroundColor: "#F7F7F5",
            backgroundImage: backPhotoUrl ? `url(${backPhotoUrl})` : undefined,
            backgroundPosition: "center",
            backgroundSize:
              design.backPhotoFit === "cover" ? "cover" : "contain",
          }}
        >
          {design.backCoverText && (
            <span
              className="absolute z-10 max-w-[80%] -translate-x-1/2 -translate-y-1/2 text-center"
              style={{
                left: `${design.backTextPosition.x}%`,
                top: `${design.backTextPosition.y}%`,
                color: design.backTextColor,
                fontSize: `${Math.max(8, design.backTextSize / 3)}px`,
                fontWeight: design.backBold ? 700 : 400,
                fontStyle: design.backItalic ? "italic" : "normal",
              }}
            >
              {design.backCoverText}
            </span>
          )}
          {!backPhotoUrl && !design.backCoverText && (
            <span className="text-[10px] text-[#9b9289]">Back cover</span>
          )}
        </div>
        <div
          className="relative flex items-center justify-center overflow-hidden"
          style={{
            backgroundColor: "#FFFFFF",
            backgroundImage: frontPhotoUrl
              ? `url(${frontPhotoUrl})`
              : undefined,
            backgroundPosition: "center",
            backgroundSize:
              design.frontPhotoFit === "cover" ? "cover" : "contain",
          }}
        >
          {design.coverText && (
            <span
              className="absolute z-10 max-w-[80%] -translate-x-1/2 -translate-y-1/2 text-center"
              style={{
                left: `${design.frontTextPosition.x}%`,
                top: `${design.frontTextPosition.y}%`,
                color: design.frontTextColor,
                fontSize: `${Math.max(8, design.frontTextSize / 3)}px`,
                fontWeight: design.frontBold ? 700 : 400,
                fontStyle: design.frontItalic ? "italic" : "normal",
              }}
            >
              {design.coverText}
            </span>
          )}
          {!frontPhotoUrl && !design.coverText && (
            <span className="text-[10px] text-[#9b9289]">Front cover</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <BookCoverSpread
      design={{
        templateId,
        uploadedImage: frontPhotoUrl,
        backUploadedImage: backPhotoUrl,
        ...design,
      }}
      defaultFit="cover"
    />
  );
}
