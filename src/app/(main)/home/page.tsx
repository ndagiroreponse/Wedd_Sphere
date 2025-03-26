import HeroSection from "@/components/home/HeroSection";
import FeaturedVendors from "@/components/home/FeaturedVendors";
import WeddingInspiration from "@/components/home/WeddingInspiration";

export default function Home() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      <FeaturedVendors />
      <WeddingInspiration />
    </main>
  );
}
