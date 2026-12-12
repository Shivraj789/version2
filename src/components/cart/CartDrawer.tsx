"use client";

import React from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
    cartSavings,
  } = useStore();

  if (!cartOpen) return null;

  const freeShippingThreshold = 999;
  const remainingForFree = Math.max(0, freeShippingThreshold - cartSubtotal);
  const progressPct = Math.min(100, (cartSubtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-[90] flex justify-end no-print">
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-600" />
            <h2 className="font-display font-bold text-lg text-slate-900">
              Your Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="px-6 py-3 bg-brand-50/70 border-b border-brand-100">
          <div className="flex items-center gap-2 text-xs font-medium text-brand-900">
            <Truck className="w-4 h-4 text-brand-600 shrink-0" />
            {remainingForFree === 0 ? (
              <span>Congrats! Your order qualifies for <strong>FREE Pan-India Shipping</strong>.</span>
            ) : (
              <span>
                Add <strong>₹{remainingForFree.toLocaleString("en-IN")}</strong> more for FREE shipping
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-brand-100 overflow-hidden">
            <div
              className="h-full bg-brand-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto flex items-center justify-center text-slate-400">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">Your cart is empty</p>
                <p className="text-xs text-slate-500 mt-1">
                  Explore brass idols, backpacks, baby pillows &amp; more.
                </p>
              </div>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                className="flex gap-3.5 p-3 rounded-2xl border border-slate-100 bg-slate-50/50"
              >
                <img
                  src={item.image}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "/images/products/merch-lamp.jpg";
                  }}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover bg-white border border-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.productId}`}
                    onClick={() => setCartOpen(false)}
                    className="text-sm font-semibold text-slate-900 line-clamp-1 hover:text-brand-600"
                  >
                    {item.name}
                  </Link>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {item.selectedColor} • {item.selectedSize}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-display font-bold text-sm text-slate-900">
                      ₹{(item.sellingPrice * item.quantity).toLocaleString("en-IN")}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.quantity - 1,
                            item.selectedColor,
                            item.selectedSize
                          )
                        }
                        className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.quantity + 1,
                            item.selectedColor,
                            item.selectedSize
                          )
                        }
                        className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(
                            item.productId,
                            item.selectedColor,
                            item.selectedSize
                          )
                        }
                        className="p-1.5 text-slate-400 hover:text-rose-500 ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-slate-100 bg-slate-50/70 space-y-3">
            <div className="flex items-center justify-between text-xs text-emerald-600 font-semibold">
              <span>Total MRP Savings</span>
              <span>-₹{cartSavings.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Subtotal (GST Included)</span>
              <span className="font-display font-bold text-xl text-slate-900">
                ₹{cartSubtotal.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="py-3 rounded-xl border border-slate-200 bg-white text-center text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold flex items-center justify-center gap-1.5 shadow-lg shadow-brand-600/20"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
