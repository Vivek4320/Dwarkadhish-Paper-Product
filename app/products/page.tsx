import type { Metadata } from "next";
import ProductsPage from "../../components/ProductsPage";

export const metadata: Metadata = {
  title: "Notebooks & Custom Stationery in Jamnagar | Dwarkadhish",
  description:
    "Single line notebooks, custom diaries, files and calendars from Dwarkadhish Paper Products, Jamnagar.",
};

export default function Page() {
  return <ProductsPage />;
}
