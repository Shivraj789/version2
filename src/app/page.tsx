import React from "react";
import { readDatabase } from "@/db/database";
import { listProductsAsync } from "@/db/repositories/productsRepo";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { SpecialOfferBanner } from "@/components/home/SpecialOfferBanner";
import { BestSellersSection } from "@/components/home/BestSellersSection";
import { PerspectiveArcGallery } from "@/components/home/PerspectiveArcGallery";
import { MarketplaceWaveSection } from "@/components/home/MarketplaceWaveSection";
import { TrustFeaturesStrip } from "@/components/home/TrustFeaturesStrip";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = readDatabase();
  const products = await listProductsAsync();
  const categoryCounts: Record<string, number> = {};
  for (const prod of products) {
    categoryCounts[prod.category] = (categoryCounts[prod.category] || 0) + 1;
  }

  return (
    <div>
      <HeroSection />
      <CategoryCarousel categories={db.categories} counts={categoryCounts} />
      <SpecialOfferBanner />
      <BestSellersSection products={products} />
      <PerspectiveArcGallery />
      <MarketplaceWaveSection />
      <TrustFeaturesStrip />
    </div>
  );
}
