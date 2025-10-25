import CTASection from "@/components/home/CTASection";
import FeaturedVendors from "@/components/home/FeaturedVendors";
import HeroSection from "@/components/home/HeroSection";
import WeddingInspiration from "@/components/home/WeddingInspiration";
import TeamSection from "@/components/home/TeamSection";

export default function Home() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      <FeaturedVendors />
      <WeddingInspiration />
      <TeamSection />
      <CTASection />
    </main>
  );
}
