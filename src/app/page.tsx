import { AudioProvider } from "@/components/audio/AudioProvider";
import { ExperienceProvider } from "@/context/ExperienceContext";
import { Navbar } from "@/components/layout/Navbar";
import { Preloader } from "@/components/layout/Preloader";
import { BrandIntroSection } from "@/components/sections/BrandIntroSection";
import { DesignPhilosophySection } from "@/components/sections/DesignPhilosophySection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { Footer } from "@/components/sections/Footer";
import { GallerySection } from "@/components/sections/GallerySection";
import { Hero } from "@/components/sections/Hero";
import { InteriorSection } from "@/components/sections/InteriorSection";
import { PerformanceSection } from "@/components/sections/PerformanceSection";
import { LiquidCursor } from "@/components/ui/LiquidCursor";

export default function HomePage() {
  return (
    <AudioProvider>
      <ExperienceProvider>
        <Preloader />
        <LiquidCursor />
        <Navbar />
        <main id="main-content" className="relative bg-carbon">
          <Hero />
          <BrandIntroSection />
          <DesignPhilosophySection />
          <PerformanceSection />
          <InteriorSection />
          <GallerySection />
          <FinalCtaSection />
        </main>
        <Footer />
      </ExperienceProvider>
    </AudioProvider>
  );
}
