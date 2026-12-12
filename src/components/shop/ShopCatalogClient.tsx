"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CategoryInfo, Product } from "@/types/ecommerce";
import { ProductCard } from "./ProductCard";

interface ShopCatalogClientProps {
  initialProducts: Product[];
  categories: CategoryInfo[];
  initialCategory?: string;
  initialSearch?: string;
}

export function ShopCatalogClient({
  initialProducts,
  categories,
  initialCategory = "all",
  initialSearch = "",
}: ShopCatalogClientProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [badgeFilter, setBadgeFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating" | "discount">("featured");
  const [maxPrice, setMaxPrice] = useState(7500);

  const filteredProducts = useMemo(() => {
    let list = [...initialProducts];

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (badgeFilter !== "all") {
      list = list.filter((p) => p.badge === badgeFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.skuId.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    list = list.filter((p) => p.sellingPrice <= maxPrice);

    switch (sortBy) {
      case "price-asc":
        list.sort((a, b) => a.sellingPrice - b.sellingPrice);
        break;
      case "price-desc":
        list.sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "discount":
        list.sort((a, b) => b.discountPercent - a.discountPercent);
        break;
      default:
        list.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }

    return list;
  }, [initialProducts, selectedCategory, badgeFilter, search, maxPrice, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-slate-100">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Sinchi.shop Catalog
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Shop All Products
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Direct from Sinchi Global Enterprises • {filteredProducts.length} verified SKUs available
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, SKU, category..."
              className="w-full h-10 pl-4 pr-9 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-400"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-10 px-3.5 rounded-xl border border-slate-200 text-sm font-medium bg-white text-slate-700 focus:outline-none focus:border-brand-400"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="discount">Highest Discount</option>
          </select>
        </div>
      </div>

      {/* Category Pills & Filters */}
      <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              selectedCategory === "all"
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            All Categories ({initialProducts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                selectedCategory === cat.slug
                  ? "bg-brand-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-semibold text-slate-700">Max Price: ₹{maxPrice.toLocaleString("en-IN")}</span>
            <input
              type="range"
              min={500}
              max={7500}
              step={250}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="accent-brand-600 w-28"
            />
          </div>

          <select
            value={badgeFilter}
            onChange={(e) => setBadgeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700"
          >
            <option value="all">All Tags</option>
            <option value="Best Seller">Best Seller</option>
            <option value="New Arrival">New Arrival</option>
            <option value="Trending">Trending</option>
            <option value="Flash Deal">Flash Deal</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 rounded-3xl bg-slate-50 border border-slate-100">
          <p className="font-display font-bold text-xl text-slate-800">
            No matching products found
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing filters or searching a different keyword.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearch("");
              setBadgeFilter("all");
              setMaxPrice(7500);
            }}
            className="mt-4 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
