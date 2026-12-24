import { auth } from "@clerk/nextjs/server";
import SiteHeader from "../components/SiteHeader";
import HomeCarousel from "../components/HomeCarousel";
import HomeProductsSection from "../components/HomeProductsSection";
import OurClients from "../components/OurClients";
import CustomerReviews from "../components/CustomerReviews";
import FAQSection from "../components/FAQSection";
import SiteFooter from "../components/SiteFooter";
import StartBookDesignSection from "../components/StartBookDesignSection";

export default async function HomePage() {
  const { userId } = await auth();

  return (
    <main id="home" className="w-full overflow-x-hidden">
      <SiteHeader isSignedIn={Boolean(userId)} showAnnouncement />
      <HomeCarousel />
      <OurClients />
      <StartBookDesignSection />
      <HomeProductsSection />
      <CustomerReviews />
      <FAQSection />
      <SiteFooter />
    </main>
  );
}
