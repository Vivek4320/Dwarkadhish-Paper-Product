import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Dwarkadhish Paper Products",
    short_name: "Dwarkadhish",
    description: "Dwarkadhish Paper Products admin and custom notebook store.",
    start_url: "/admin",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#211F1F",
    icons: [
      { src: "/Main-Logo.png", sizes: "any", type: "image/png" },
    ],
  };
}
