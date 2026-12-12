"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const ARC_CARDS = [
  {
    step: "#01",
    title: "Sacred Brass Idols",
    category: "religious-idols",
    image: "/images/products/idol-ganesha.jpg",
    fallback: "/images/products/baby-pillow.jpg",
    tag: "Moradabad Craft",
  },
  {
    step: "#02",
    title: "Travel & Backpacks",
    category: "backpacks-luggage",
    image: "/images/products/backpack-nomad.jpg",
    fallback: "/images/products/backpack-nomad.jpg",
    tag: "900D Waterproof",
  },
  {
    step: "#03",
    title: "Organic Baby Care",
    category: "baby-care",
    image: "/images/products/baby-pillow.jpg",
    fallback: "/images/products/baby-pillow.jpg",
    tag: "GOTS Muslin",
  },
  {
    step: "#04",
    title: "Kitchen & Thermos",
    category: "home-kitchen",
    image: "/images/products/kitchen-flask.jpg",
    fallback: "/images/products/merch-lamp.jpg",
    tag: "304 Steel Lock",
  },
  {
    step: "#05",
    title: "Lifestyle Leather",
    category: "lifestyle-accessories",
    image: "/images/products/lifestyle-wallet.jpg",
    fallback: "/images/products/lifestyle-wallet.jpg",
    tag: "RFID Shielded",
  },
  {
    step: "#06",
    title: "Smart Home Utility",
    category: "general-merchandise",
    image: "/images/products/merch-lamp.jpg",
    fallback: "/images/products/merch-lamp.jpg",
    tag: "Everyday Tech",
  },
];

// Creates the signature curved perspective arc from the uploaded reference design
const DESKTOP_TRANSFORMS = [
  { rotateY: 22, scale: 1.06, translateY: -8 },
  { rotateY: 13, scale: 0.96, translateY: 6 },
  { rotateY: 5, scale: 0.9, translateY: 14 },
  { rotateY: -5, scale: 0.9, translateY: 14 },
  { rotateY: -13, scale: 0.96, translateY: 6 },
  { rotateY: -22, scale: 1.06, translateY: -8 },
];

export function PerspectiveArcGallery() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <section className="py-20 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <p className="text-xs sm:text-sm font-bold tracking-wide text-saffron-500 uppercase">
          Curated by Sinchi Global Enterprises
        </p>
        <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 max-w-2xl mx-auto leading-[1.12]">
          Explore Every Craft We Source &amp; Deliver
        </h2>
        <p className="mt-3 text-sm sm:text-base text-slate-500 max-w-xl mx-auto">
          From handcrafted temple brass idols to waterproof commuter backpacks, organic baby
          pillows, and smart home essentials — quality-checked for direct &amp; marketplace buyers.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-saffron-300 text-sm font-semibold text-slate-800 transition-all group"
          >
            <span>Explore Full Collection</span>
            <span className="w-8 h-8 rounded-full bg-saffron-500 text-white flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>

        {/* 3D Perspective Curved Arc Showcase */}
        <div
          className="mt-14 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-3 items-center"
          style={{ perspective: "1300px" }}
        >
          {ARC_CARDS.map((card, idx) => {
            const tr = DESKTOP_TRANSFORMS[idx];
            const isHovered = hoveredIdx === idx;
            return (
              <Link
                key={card.step}
                href={`/shop?category=${card.category}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="group relative block rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-lg transition-all duration-500 ease-out"
                style={{
                  transform: isHovered
                    ? "rotateY(0deg) scale(1.08) translateY(-14px)"
                    : `rotateY(${tr.rotateY}deg) scale(${tr.scale}) translateY(${tr.translateY}px)`,
                  boxShadow: isHovered
                    ? "0 25px 45px -12px rgba(88, 40, 245, 0.28)"
                    : "0 14px 28px -12px rgba(17, 16, 34, 0.16)",
                  zIndex: isHovered ? 20 : 10 - Math.abs(idx - 2),
                }}
              >
                <div className="aspect-[3/4] relative overflow-hidden bg-[#f6f6fa]">
                  <img
                    src={card.image}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = card.fallback;
                    }}
                    alt={card.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-[10px] font-bold text-slate-800 shadow-sm">
                      {card.tag}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-left">
                    <p className="text-xs font-semibold text-saffron-300">{card.step}</p>
                    <p className="text-sm font-bold text-white leading-snug">
                      {card.title}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* 4-Step Brand Promise Row matching Reference Image 1 */}
        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto pt-4">
          {[
            { num: "#01", label: "Direct Bulk Sourcing" },
            { num: "#02", label: "Multi-Point QC Check" },
            { num: "#03", label: "Razorpay & Fast Dispatch" },
            { num: "#04", label: "Live Order ID Tracking" },
          ].map((item) => (
            <div key={item.num} className="text-center">
              <p className="text-xs font-bold text-saffron-500">{item.num}</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
