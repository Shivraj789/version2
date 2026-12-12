"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Product } from "@/types/ecommerce";
import { ProductCard } from "@/components/shop/ProductCard";

interface BestSellersSectionProps {
  products: Product[];
}

const TABS = ["All Featured", "Best Seller", "New Arrival", "Trending", "Flash Deal"] as const;

export function BestSellersSection({ products }: BestSellersSectionProps) {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("All Featured");

  const filtered =
    activeTab === "All Featured"
      ? products.slice(0, 8)
      : products.filter((p) => p.badge === activeTab).slice(0, 8);

  return (
    <section className="py-16 bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Our Collection
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Explore Our Best Sellers
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  activeTab === tab
                    ? "bg-brand-600 text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-brand-300"
                }`}
              >
                {tab}
              </button>
            ))}
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-slate-200 hover:border-brand-400 text-xs font-semibold text-slate-900 ml-1"
            >
              View All Products <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </div>
    </section>
  );
}
