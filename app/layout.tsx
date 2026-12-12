import { ClerkProvider } from "@clerk/nextjs";
import { Suspense } from "react";
import type { Metadata } from "next";
import CookieConsent from "../components/CookieConsent";
import MobileBottomNav from "../components/MobileBottomNav";
import "./globals.css";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Dwarkadhish",
    statusBarStyle: "default",
  },
  title: "Dwarkadhish Paper Products | Custom Notebooks & Stationery",
  description:
    "Explore quality notebooks, customized paper products and stationery from Dwarkadhish Paper Products, Jamnagar, Gujarat.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ClerkProvider>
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
