import type { Metadata } from "next";
import { BrandPhilosophy } from "@/components/home/BrandPhilosophy";
import { BrandStatement } from "@/components/home/BrandStatement";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { HeroSection } from "@/components/home/HeroSection";
import { IngredientSpotlight } from "@/components/home/IngredientSpotlight";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { RoutineSection } from "@/components/home/RoutineSection";
import { ValueStrip } from "@/components/home/ValueStrip";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name} | ${siteConfig.tagline}` },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ValueStrip />
      <FeaturedProducts />
      <BrandPhilosophy />
      <IngredientSpotlight />
      <RoutineSection />
      <BrandStatement />
      <ReviewsSection />
      <NewsletterSection />
    </>
  );
}
