import type { MetadataRoute } from "next";

const site = "https://www.dwarkadhishpaperproducts.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/products", "/customize-book", "/about", "/contact"].map(
    (path) => ({ url: `${site}${path}` }),
  );
}
