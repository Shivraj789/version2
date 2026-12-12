"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Grid } from "lucide-react";
import { CategoryInfo } from "@/types/ecommerce";

interface CategoryCarouselProps {
  categories: CategoryInfo[];
  counts: Record<string, number>;
}

const IMAGE_FALLBACKS: Record<string, string> = {
  "religious-idols": "/images/products/idol-ganesha.jpg",
  "backpacks-luggage": "/images/products/backpack-nomad.jpg",
  "baby-care": "/images/products/baby-pillow.jpg",
  "home-kitchen": "/images/products/kitchen-flask.jpg",
  "lifestyle-accessories": "/images/products/lifestyle-wallet.jpg",
  "general-merchandise": "/images/products/merch-lamp.jpg",
};

export function CategoryCarousel({ categories, counts }: CategoryCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: dir === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 uppercase tracking-wider">
              <Grid className="w-3.5 h-3.5" />
              Shop by Category
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Browse by Category
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Previous categories"
              className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 text-slate-700"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Next categories"
              className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 text-slate-700"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto no-scrollbar"
        >
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group rounded-2xl border border-slate-100 bg-white hover:border-brand-200 p-4 text-center shadow-[0_4px_20px_rgba(17,16,34,0.03)] hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-20 h-20 mx-auto rounded-2xl bg-[#f6f6fa] p-2 overflow-hidden flex items-center justify-center group-hover:scale-105 transition-transform">
                <img
                  src={IMAGE_FALLBACKS[cat.slug] || cat.image}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "/images/products/merch-lamp.jpg";
                  }}
                  alt={cat.name}
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <h3 className="mt-3 font-semibold text-sm text-slate-900 group-hover:text-brand-700 transition-colors">
                {cat.shortName}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {counts[cat.slug] || 0} Products
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
