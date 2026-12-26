import { ClerkProvider } from "@clerk/nextjs";
import { Suspense } from "react";
import type { Metadata } from "next";
import CookieConsent from "../components/CookieConsent";
import MobileBottomNav from "../components/MobileBottomNav";
import CustomizePopup from "../components/CustomizePopup";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.dwarkadhishpaperproducts.com"),
  title: "Dwarkadhish Paper Products | Custom Notebooks in Jamnagar",
  description:
    "Custom and bulk notebooks made in Jamnagar, Gujarat. Add your photo or logo. Minimum order 10 books.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {process.env.NODE_ENV === "development" && (
          <script
            src="https://unpkg.com/react-scan/dist/auto.global.js"
            crossOrigin="anonymous"
          />
        )}
        <ClerkProvider>
          {children}
          <Suspense fallback={null}>
            <MobileBottomNav />
            <CustomizePopup />
          </Suspense>
          <CookieConsent />
        </ClerkProvider>
      </body>
    </html>
  );
}
