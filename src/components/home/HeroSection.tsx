"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, PackageSearch, Sparkles, Star } from "lucide-react";
import { ThreeProductShowcase } from "./ThreeProductShowcase";

const HERO_SLIDES = [
  {
    badge: "New Arrival • Heritage Craft",
    title: "Sacred Brass Idols & Modern Living.",
    subtitle:
      "Handcrafted Moradabad brass idols, waterproof travel backpacks, organic baby pillows & home essentials — direct from Sinchi Global Enterprises.",
    price: "₹1,699",
    itemTitle: "Divine Brass Ganesha",
    image: "/images/products/idol-ganesha.jpg",
    fallback: "/images/products/backpack-nomad.jpg",
    accent: "#5828f5",
    secondary: "#f97316",
    href: "/shop?category=religious-idols",
  },
  {
    badge: "Best Seller • Commuter Series",
    title: "Built to Travel. Priced Direct.",
    subtitle:
      "900D waterproof laptop backpacks & polycarbonate cabin luggage trusted on Myntra, Amazon & Flipkart — now with direct Sinchi.shop savings.",
    price: "₹1,899",
    itemTitle: "Nomad 42L Backpack",
    image: "/images/products/backpack-nomad.jpg",
    fallback: "/images/products/backpack-nomad.jpg",
    accent: "#4f46e5",
    secondary: "#10b981",
    href: "/shop?category=backpacks-luggage",
  },
  {
    badge: "Baby Care • 100% Organic Cotton",
    title: "Gentle Comfort for Little Ones.",
    subtitle:
      "GOTS-certified organic muslin head-shaping pillows, bolster sets & BPA-free feeding kits crafted with zero harsh dyes.",
    price: "₹549",
    itemTitle: "CloudSoft Baby Pillow",
    image: "/images/products/baby-pillow.jpg",
    fallback: "/images/products/baby-pillow.jpg",
    accent: "#ec4899",
    secondary: "#f59e0b",
    href: "/shop?category=baby-care",
  },
];

export function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[activeSlide];

  return (
    <section className="hero-mesh-bg relative overflow-hidden border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy Column (Inspired by Reference Image 2) */}
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-saffron-100/90 text-saffron-700 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              {slide.badge}
            </span>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[56px] font-bold tracking-tight text-slate-900 leading-[1.08]">
              {slide.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              {slide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href={slide.href}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/track-order"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-sm shadow-sm transition-all"
              >
                <PackageSearch className="w-4 h-4 text-brand-600" />
                Track Order ID
              </Link>
            </div>

            {/* Social Proof Row matching Reference Image 2 */}
            <div className="pt-3 flex items-center gap-4">
              <div className="flex -space-x-2.5">
                {["AS", "AM", "SD", "RC"].map((init, i) => (
                  <div
                    key={init}
                    className={`w-9 h-9 rounded-full border-2 border-white flex items-center justify-center text-[11px] font-bold text-white shadow-sm ${
                      ["bg-brand-600", "bg-saffron-500", "bg-emerald-500", "bg-pink-500"][i]
                    }`}
                  >
                    {init}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                  <span className="text-xs font-bold text-slate-900 ml-1">4.8/5</span>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  <strong className="text-slate-900">4,800+</strong> Happy Customers Across India
                </p>
              </div>
            </div>
          </div>

          {/* Right Interactive 3D + Floating Product Column */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl bg-white/65 backdrop-blur-xl border border-white shadow-[0_24px_60px_-15px_rgba(88,40,245,0.16)] p-4 sm:p-6 min-h-[380px] sm:min-h-[430px] flex items-center justify-center">
              {/* Live 3D Three.js Elements Backdrop */}
              <div className="absolute inset-0 opacity-90">
                <ThreeProductShowcase
                  accentHex={slide.accent}
                  secondaryHex={slide.secondary}
                />
              </div>

              {/* Floating Product Spotlight Card */}
              <div className="relative z-10 pointer-events-none flex flex-col items-center">
                <div className="w-52 h-52 sm:w-64 sm:h-64 rounded-3xl overflow-hidden bg-white/90 p-2 shadow-2xl border border-white animate-floatSlow">
                  <img
                    src={slide.image}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = slide.fallback;
                    }}
                    alt={slide.itemTitle}
                    className="w-full h-full object-cover rounded-2xl"
                  />
                </div>

                {/* Price Bubble matching Reference Image 2 */}
                <div className="absolute -top-3 -right-4 sm:-right-8 bg-white rounded-full px-4 py-2.5 shadow-xl border border-brand-100 text-center">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Only
                  </span>
                  <span className="font-display font-bold text-base sm:text-lg text-brand-700">
                    {slide.price}
                  </span>
                </div>

                {/* Interactive 3D Badge */}
                <div className="mt-3 px-4 py-1.5 rounded-full bg-slate-900/85 backdrop-blur text-white text-xs font-semibold shadow-lg">
                  {slide.itemTitle} • Drag / Hover 3D Aura
                </div>
              </div>
            </div>

            {/* Slider Pagination Dots */}
            <div className="mt-5 flex items-center justify-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.itemTitle}
                  type="button"
                  aria-label={`Hero slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeSlide
                      ? "w-8 bg-brand-600"
                      : "w-2.5 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
