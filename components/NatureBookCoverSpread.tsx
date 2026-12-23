import Image from "next/image";

const NATURE_ARTWORK: Record<string, { name: string; overlay: string }> = {
  "nature-youva-yellow": {
    name: "Youva Yellow",
    overlay: "/Templates/nature/overlay1_youvayellow_clean.png",
  },
  "nature-royal-blue": {
    name: "Royal Blue",
    overlay: "/Templates/nature/overlay2_royalblue_clean.png",
  },
  "nature-emerald-green": {
    name: "Emerald Green",
    overlay: "/Templates/nature/overlay3_emeraldgreen_clean.png",
  },
};

export default function NatureBookCoverSpread({
  templateId,
  uploadedImage,
  className = "",
}: {
  templateId?: string;
  uploadedImage?: string | null;
  className?: string;
}) {
  const template =
    NATURE_ARTWORK[templateId || ""] ?? NATURE_ARTWORK["nature-youva-yellow"];

  return (
    <div
      aria-label={`Nature notebook preview · ${template.name}`}
      className={`relative aspect-[888/590] w-full overflow-hidden bg-white ${className}`}
    >
      <div className="absolute inset-y-0 right-0 z-0 w-[48.423%] overflow-hidden bg-white">
        {uploadedImage ? (
          <img
            src={uploadedImage}
            alt="Uploaded front cover photo"
            className="h-full w-full object-cover"
          />
        ) : null}
      </div>
      <Image
        src={template.overlay}
        alt=""
        aria-hidden="true"
        fill
        sizes="(max-width: 768px) 100vw, 900px"
        className="pointer-events-none z-10 select-none object-fill"
      />
    </div>
  );
}
