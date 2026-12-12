"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  ChevronDown,
  Menu,
  X,
  PackageSearch,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Product } from "@/types/ecommerce";

const CATEGORY_LINKS = [
  { slug: "religious-idols", label: "Religious Idols & Statues" },
  { slug: "backpacks-luggage", label: "Backpacks & Travel Bags" },
  { slug: "baby-care", label: "Baby Pillows & Care" },
  { slug: "home-kitchen", label: "Home & Kitchen" },
  { slug: "lifestyle-accessories", label: "Lifestyle Accessories" },
  { slug: "general-merchandise", label: "General Merchandise" },
];

export function SinchiLogo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="sinchiGrad" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5828f5" />
          <stop offset="55%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
      </defs>
      <rect width="44" height="44" rx="12" fill="url(#sinchiGrad)" />
      <path
        d="M28.5 14.5C26.7 12.9 24.4 12 21.8 12C17.4 12 14.2 14.3 14.2 17.6C14.2 21.1 17.8 22.1 22.2 22.8C26.5 23.5 29.8 24.5 29.8 28.1C29.8 31.6 26.4 33.8 21.7 33.8C18.3 33.8 15.2 32.5 13.3 30.3"
        stroke="white"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="31.5" cy="12.5" r="2.6" fill="#fed7aa" />
    </svg>
  );
}

export function Navbar() {
  const router = useRouter();
  const { cartCount, wishlist, customer, setCartOpen } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?search=${encodeURIComponent(q)}`);
        const data = await res.json();
        setSuggestions((data.products || []).slice(0, 5));
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    router.push(`/shop${searchQuery.trim() ? `?search=${encodeURIComponent(searchQuery.trim())}` : ""}`);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/92 backdrop-blur-xl border-b border-slate-100 shadow-[0_4px_24px_rgba(17,16,34,0.03)] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
            <SinchiLogo size={38} />
          </div>
          <div className="leading-tight">
            <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-slate-900">
              Sinchi<span className="text-brand-600">.shop</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Global Enterprises
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700">
          <Link href="/" className="hover:text-brand-600 transition-colors">
            Home
          </Link>
          <Link href="/shop" className="hover:text-brand-600 transition-colors">
            Shop
          </Link>
          <div
            className="relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCatOpen(!catOpen)}
              className="inline-flex items-center gap-1 hover:text-brand-600 transition-colors py-2"
            >
              Categories <ChevronDown className="w-4 h-4" />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 animate-in fade-in duration-150">
                {CATEGORY_LINKS.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/shop?category=${cat.slug}`}
                    onClick={() => setCatOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                  >
                    {cat.label}
                  </Link>
                ))}
                <div className="border-t border-slate-100 mt-1 pt-1">
                  <Link
                    href="/categories"
                    onClick={() => setCatOpen(false)}
                    className="block px-3.5 py-2 rounded-xl text-xs font-semibold text-brand-600 hover:bg-brand-50"
                  >
                    Browse All Categories →
                  </Link>
                </div>
              </div>
            )}
          </div>
          <Link
            href="/track-order"
            className="inline-flex items-center gap-1.5 hover:text-brand-600 transition-colors"
          >
            <PackageSearch className="w-4 h-4 text-brand-500" />
            Track Order
          </Link>
          <Link href="/about" className="hover:text-brand-600 transition-colors">
            About
          </Link>
          <Link href="/contact" className="hover:text-brand-600 transition-colors">
            Contact
          </Link>
        </nav>

        {/* Search & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div ref={searchBoxRef} className="relative hidden md:block w-56 xl:w-64">
            <form onSubmit={handleSearchSubmit}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                placeholder="Search idols, bags, SKU..."
                className="w-full h-10 pl-4 pr-10 rounded-full bg-slate-100/80 border border-slate-200/70 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition-all"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-brand-600"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-12 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50">
                {suggestions.map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.id}`}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-slate-50 transition-colors"
                  >
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-100"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {prod.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {prod.skuId} • ₹{prod.sellingPrice.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/account?tab=wishlist"
            aria-label="Wishlist"
            className="relative p-2.5 rounded-full hover:bg-slate-100 text-slate-700 transition-colors"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open Cart"
            className="relative p-2.5 rounded-full hover:bg-slate-100 text-slate-700 transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <Link
            href="/account"
            aria-label="My Account"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-slate-200 hover:border-brand-300 hover:bg-brand-50/50 text-xs font-semibold text-slate-700 transition-colors"
          >
            <User className="w-4 h-4 text-brand-600" />
            <span className="max-w-[80px] truncate">
              {customer ? customer.name.split(" ")[0] : "Account"}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-xl hover:bg-slate-100 text-slate-700"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, SKU, categories..."
              className="w-full h-10 pl-4 pr-10 rounded-full bg-slate-100 text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            <Link href="/" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50">
              Home
            </Link>
            <Link href="/shop" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50">
              Shop All
            </Link>
            <Link href="/categories" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50">
              Categories
            </Link>
            <Link href="/track-order" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-brand-50 text-brand-700 font-semibold">
              Track Order
            </Link>
            <Link href="/orders" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50">
              My Orders
            </Link>
            <Link href="/account" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50">
              My Account
            </Link>
            <Link href="/support" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50">
              Support &amp; FAQ
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50">
              Contact Us
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
