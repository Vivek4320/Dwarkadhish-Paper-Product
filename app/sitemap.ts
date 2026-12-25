import type { MetadataRoute } from "next";

const site = "https://www.dwarkadhishpaperproducts.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/products",
    "/customize-book",
    "/about",
    "/contact",
    "/terms-and-conditions",
    "/return-refund-policy",
  ].map((path) => ({ url: `${site}${path}` }));
}
