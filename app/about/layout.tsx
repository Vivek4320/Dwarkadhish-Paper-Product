import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Notebook Manufacturer in Jamnagar | Dwarkadhish",
  description:
    "Dwarkadhish Paper Products prints and binds notebooks in Jamnagar, Gujarat.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
