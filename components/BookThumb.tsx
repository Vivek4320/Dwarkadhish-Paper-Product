import type { CartDesign } from "../lib/cart-design";
import BookCoverSpread from "./BookCoverSpread";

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
  return (
    <BookCoverSpread
      design={{
        templateId,
        uploadedImage: frontPhotoUrl,
        backUploadedImage:
          design.category === "classic" ? backPhotoUrl : null,
        ...design,
      }}
      defaultFit="cover"
    />
  );
}
