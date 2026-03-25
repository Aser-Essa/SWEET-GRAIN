import { HeroSection } from '@/components/sections/HeroSection';
import { FeatureSplitSection } from '@/components/sections/FeatureSplitSection';
import { ProcessSection } from '@/components/sections/ProcessSection';
import { PatienceSection } from '@/components/sections/PatienceSection';
import { FeaturedProductCTA } from '@/components/sections/FeaturedProductCTA';
import { InstagramSection } from '@/components/sections/InstagramSection';
import { StatsBar } from '@/components/sections/StatsBar';
import { FeaturedProductsCarousel } from '@/components/sections/FeaturedProductsCarousel';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';

export default function Home() {
  return (
    <div className="w-full flex flex-col overflow-hidden bg-cream">
      <HeroSection />
      <StatsBar />
      <FeatureSplitSection />
      <FeaturedProductsCarousel />
      <ProcessSection />
      <PatienceSection />
      <TestimonialsSection />
      <FeaturedProductCTA />
      <InstagramSection />
    </div>
  );
}
