import CTASection from "@/components/home/CTASection";
import FAQ from "@/components/home/FAQ";
import FeaturedVendors from "@/components/home/FeaturedVendors";
import HeroSection from "@/components/home/HeroSection";
import WeddingInspiration from "@/components/home/WeddingInspiration";

export default function Home() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      <FeaturedVendors />
      <WeddingInspiration />
      <FAQ />
      <CTASection />
    </main>
  );
}
