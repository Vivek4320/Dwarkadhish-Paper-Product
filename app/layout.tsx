import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Suspense } from "react";
import InnerPageNav from "../components/InnerPageNav";
import MobileBottomNav from "../components/MobileBottomNav";
import CookieConsent from "../components/CookieConsent";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dwarkadhish Paper Products | Custom Notebooks & Stationery",
  description:
    "Explore quality notebooks, customized paper products and stationery from Dwarkadhish Paper Products, Jamnagar, Gujarat.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider>
          <Suspense fallback={null}>
            <InnerPageNav />
          </Suspense>
          {children}
          <Suspense fallback={null}>
            <MobileBottomNav />
          </Suspense>
          <CookieConsent />
        </ClerkProvider>
      </body>
    </html>
  );
}
