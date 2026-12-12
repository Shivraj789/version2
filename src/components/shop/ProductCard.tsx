"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { Product } from "@/types/ecommerce";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const isWishlisted = wishlist.includes(product.id);

  const badgeColors: Record<string, string> = {
    "Best Seller": "bg-brand-600 text-white",
    "New Arrival": "bg-emerald-600 text-white",
    Trending: "bg-saffron-500 text-white",
    "Flash Deal": "bg-rose-600 text-white",
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 shadow-[0_6px_24px_rgba(17,16,34,0.04)] hover:shadow-[0_18px_38px_rgba(88,40,245,0.12)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Image Box */}
      <div className="relative aspect-[4/3] bg-[#f6f6fa] p-3 overflow-hidden">
        {product.badge && (
          <span
            className={`absolute top-3 left-3 z-10 px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wide shadow-sm ${
              badgeColors[product.badge] || "bg-brand-600 text-white"
            }`}
          >
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all ${
            isWishlisted
              ? "bg-rose-500 text-white scale-110"
              : "bg-white/90 text-slate-500 hover:text-rose-500"
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? "fill-white" : ""}`} />
        </button>

        <Link href={`/products/${product.id}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/images/products/merch-lamp.jpg";
            }}
            alt={product.name}
            className="w-full h-full object-cover rounded-xl transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
      </div>

      {/* Info Box */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 font-medium">
            <span>{product.subcategory}</span>
            <span>{product.skuId}</span>
          </div>

          <Link
            href={`/products/${product.id}`}
            className="mt-1 block font-semibold text-sm text-slate-900 hover:text-brand-600 transition-colors line-clamp-2 leading-snug"
          >
            {product.name}
          </Link>

          <div className="mt-2 flex items-center gap-1.5">
            <div className="flex items-center text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.round(product.rating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-200"
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] text-slate-500 font-medium">
              ({product.reviewCount})
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-50">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-bold text-base text-slate-900">
                ₹{product.sellingPrice.toLocaleString("en-IN")}
              </span>
              {product.mrp > product.sellingPrice && (
                <span className="text-xs text-slate-400 line-through">
                  ₹{product.mrp.toLocaleString("en-IN")}
                </span>
              )}
            </div>
            {product.discountPercent > 0 && (
              <span className="text-[10px] font-bold text-emerald-600">
                Save {product.discountPercent}% • GST Incl.
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => addToCart(product, 1)}
            disabled={product.stockQuantity === 0}
            aria-label={`Add ${product.name} to cart`}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-brand-600 text-slate-700 hover:text-white flex items-center justify-center transition-colors disabled:opacity-40"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
