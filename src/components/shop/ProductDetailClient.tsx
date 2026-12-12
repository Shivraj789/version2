"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Heart,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { Product } from "@/types/ecommerce";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
}

export function ProductDetailClient({ product, related }: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, wishlist, showToast } = useStore();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "Standard");
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "Standard");
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState("");
  const [pinResult, setPinResult] = useState<string | null>(null);

  const isWishlisted = wishlist.includes(product.id);

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPinResult("Please enter a valid 6-digit Indian PIN code.");
      return;
    }
    const isMetro = /^[1456]/.test(pincode.trim());
    setPinResult(
      `Serviceable via Shiprocket (Delhivery / BlueDart). Estimated delivery in ${
        isMetro ? "2–3 business days" : "4–5 business days"
      }. Razorpay (UPI, Cards & NetBanking) available!`
    );
  };

  const handleBuyNow = () => {
    addToCart(product, qty, selectedColor, selectedSize);
    router.push("/checkout");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-slate-500 mb-6 flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category}`} className="hover:text-brand-600 capitalize">
          {product.category.replace("-", " ")}
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Left Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] rounded-3xl bg-[#f6f6fa] border border-slate-100 p-6 flex items-center justify-center overflow-hidden relative">
            {product.badge && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-brand-600 text-white text-xs font-bold shadow">
                {product.badge}
              </span>
            )}
            <img
              src={product.images[activeImage] || product.images[0]}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/images/products/merch-lamp.jpg";
              }}
              alt={product.name}
              className="w-full h-full object-contain rounded-2xl"
            />
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 rounded-2xl border-2 overflow-hidden bg-[#f6f6fa] p-1.5 transition-all ${
                    activeImage === i ? "border-brand-600 shadow" : "border-slate-100"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover rounded-xl" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Info & Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-700">
                {product.brand}
              </span>
              <span>Product ID: {product.id}</span>
              <span>•</span>
              <span>SKU: {product.skuId}</span>
            </div>

            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold">
                <span>{product.rating}</span>
                <Star className="w-3.5 h-3.5 fill-emerald-600" />
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {product.reviewCount} verified ratings
              </span>
              <span className="text-xs font-semibold text-emerald-600">
                {product.stockQuantity > 0
                  ? `In Stock (${product.stockQuantity} units ready)`
                  : "Out of Stock"}
              </span>
            </div>
          </div>

          {/* Price Box */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-bold text-slate-900">
                ₹{product.sellingPrice.toLocaleString("en-IN")}
              </span>
              {product.mrp > product.sellingPrice && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    ₹{product.mrp.toLocaleString("en-IN")}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                    {product.discountPercent}% OFF
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Inclusive of {product.gstRate}% GST (HSN: {product.hsnCode}) • GST Tax Invoice provided
            </p>
          </div>

          {/* Variants */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Colour / Finish
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      selectedColor === c
                        ? "border-brand-600 bg-brand-50 text-brand-700"
                        : "border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Size / Variant
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      selectedSize === s
                        ? "border-brand-600 bg-brand-50 text-brand-700"
                        : "border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quantity + CTA */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="px-3.5 py-3 text-sm font-bold text-slate-600 hover:text-slate-900"
              >
                -
              </button>
              <span className="px-3 text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(qty + 1)}
                className="px-3.5 py-3 text-sm font-bold text-slate-600 hover:text-slate-900"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={() => addToCart(product, qty, selectedColor, selectedSize)}
              disabled={product.stockQuantity === 0}
              className="flex-1 min-w-[160px] py-3.5 px-6 rounded-xl border-2 border-brand-600 text-brand-700 hover:bg-brand-50 font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-40"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.stockQuantity === 0}
              className="flex-1 min-w-[160px] py-3.5 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-brand-600/25 transition-all disabled:opacity-40"
            >
              <Zap className="w-4 h-4" />
              Buy Now (Razorpay)
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Save to Wishlist"
              className={`p-3.5 rounded-xl border transition-colors ${
                isWishlisted
                  ? "border-rose-300 bg-rose-50 text-rose-600"
                  : "border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? "fill-rose-500" : ""}`} />
            </button>
          </div>

          {/* PIN Code Checker */}
          <form onSubmit={checkPincode} className="p-4 rounded-2xl border border-slate-200 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <MapPin className="w-4 h-4 text-brand-600" />
              Check Delivery &amp; Shiprocket Serviceability
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit PIN code (e.g. 110001)"
                className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-400"
              />
              <button
                type="submit"
                className="px-4 h-10 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-brand-600 transition-colors"
              >
                Check
              </button>
            </div>
            {pinResult && (
              <p className="text-xs text-emerald-700 font-medium flex items-start gap-1.5 pt-1">
                <Truck className="w-4 h-4 shrink-0 mt-0.5" />
                {pinResult}
              </p>
            )}
          </form>

          {/* Description & Highlights */}
          <div className="space-y-3 pt-2">
            <h2 className="font-display font-bold text-lg text-slate-900">
              Product Highlights &amp; Specifications
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
            <ul className="space-y-1.5">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block">Weight &amp; Dimensions</span>
                <strong className="text-slate-800">
                  {product.weightGrams}g • {product.dimensionsCm} cm
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block">Warranty &amp; Returns</span>
                <strong className="text-slate-800">{product.warranty}</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block">Return Policy</span>
                <strong className="text-slate-800">{product.returnPolicy}</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block">Available Channels</span>
                <strong className="text-slate-800">{product.marketplaces.join(", ")}</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 pt-2 border-t border-slate-100">
            <ShieldCheck className="w-4 h-4 text-brand-600" />
            <span>Fulfilled by Sinchi Global Enterprises • Bulk Wholesale Inquiry: +91 8178113522</span>
            <button
              type="button"
              onClick={() => showToast("SKU copied to clipboard!")}
              className="ml-auto text-brand-600 font-semibold hover:underline"
            >
              <Package className="w-3.5 h-3.5 inline mr-1" />
              Copy SKU
            </button>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-16 pt-10 border-t border-slate-100">
        <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
          Verified Customer Reviews ({product.reviews.length})
        </h2>
        {product.reviews.length === 0 ? (
          <p className="text-sm text-slate-500">
            Be the first to review this Sinchi Global Enterprises product after your order is delivered!
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {product.reviews.map((rev) => (
              <div key={rev.id} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-slate-900">{rev.customerName}</strong>
                  <span className="text-xs text-slate-400">{rev.date}</span>
                </div>
                <div className="flex items-center gap-1 mt-1 text-amber-400">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                  {rev.verified && (
                    <span className="ml-2 text-[11px] font-semibold text-emerald-600">
                      ✓ Verified Sinchi.shop Buyer
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-semibold text-sm text-slate-900">{rev.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-10 border-t border-slate-100">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
            You May Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
