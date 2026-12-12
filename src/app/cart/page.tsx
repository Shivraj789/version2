"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, cartSubtotal, cartSavings } = useStore();
  const shippingCharge = cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 59;
  const total = cartSubtotal + shippingCharge;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl font-bold text-slate-900 mb-8">
        Shopping Cart
      </h1>

      {cart.length === 0 ? (
        <div className="rounded-3xl border border-slate-100 bg-slate-50/70 p-12 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 text-slate-400 mx-auto" />
          <h2 className="font-display text-xl font-bold text-slate-800">
            Your shopping cart is empty
          </h2>
          <p className="text-sm text-slate-500">
            Discover religious idols, backpacks, baby pillows, and kitchen essentials.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 text-white text-sm font-semibold"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 rounded-xl object-cover bg-slate-50 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-semibold text-base text-slate-900 hover:text-brand-600"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5">
                    SKU: {item.skuId} • {item.selectedColor} • {item.selectedSize}
                  </p>
                  <p className="text-xs text-emerald-600 font-medium mt-1">
                    GST {item.gstRate}% Included (HSN {item.hsnCode})
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="inline-flex items-center rounded-xl border border-slate-200">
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
                      className="p-2 hover:bg-slate-50"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-bold">{item.quantity}</span>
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
                      className="p-2 hover:bg-slate-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[90px]">
                    <p className="font-display font-bold text-base text-slate-900">
                      ₹{(item.sellingPrice * item.quantity).toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-slate-400 line-through">
                      ₹{(item.mrp * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeFromCart(item.productId, item.selectedColor, item.selectedSize)
                    }
                    className="p-2 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-3xl border border-slate-100 bg-slate-50/70 p-6 space-y-4 sticky top-24">
              <h2 className="font-display font-bold text-lg text-slate-900">
                Order Summary
              </h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Items Subtotal</span>
                  <span>₹{cartSubtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Direct MRP Discount</span>
                  <span>-₹{cartSavings.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping (Free over ₹999)</span>
                  <span>{shippingCharge === 0 ? "FREE" : `₹${shippingCharge}`}</span>
                </div>
                <div className="border-t border-slate-200 pt-3 flex justify-between font-display font-bold text-lg text-slate-900">
                  <span>Estimated Total</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20"
              >
                Proceed to Razorpay Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
