"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, PackageSearch, User } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Order } from "@/types/ecommerce";
import { GSTInvoiceModal } from "@/components/orders/GSTInvoiceModal";

export default function OrdersPage() {
  const { customer, customerOrders, authLoading } = useStore();
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-sm text-slate-500">
        Loading your personal orders...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Personal Order History
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            My Orders
          </h1>
        </div>
        <Link
          href="/track-order"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold"
        >
          <PackageSearch className="w-4 h-4" />
          Search by Order ID
        </Link>
      </div>

      {!customer ? (
        <div className="rounded-3xl border border-slate-100 bg-slate-50/70 p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Sign In to View Your Orders
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Each customer has their own private window. Sign in with Google or your saved
            credentials to view your personal order history and saved addresses.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link
              href="/account"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
            >
              <User className="w-4 h-4" />
              Sign In / Register
            </Link>
            <Link
              href="/track-order"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-semibold"
            >
              Track Guest Order ID
            </Link>
          </div>
        </div>
      ) : customerOrders.length === 0 ? (
        <div className="rounded-3xl border border-slate-100 bg-slate-50/70 p-10 text-center space-y-3">
          <p className="font-semibold text-slate-800">
            No orders found yet for {customer.email}
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold"
          >
            Browse Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {customerOrders.map((ord) => (
            <div
              key={ord.orderId}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-base text-slate-900">
                    {ord.orderId}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
                    {ord.status}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                    {ord.paymentMethod} ({ord.paymentStatus})
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {ord.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                </p>
                <p className="text-xs text-slate-400">
                  Date: {ord.createdAt.slice(0, 10)} • UTR/Ref: {ord.transactionId} • AWB:{" "}
                  {ord.awbNumber}
                </p>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-3">
                <div className="text-right mr-2">
                  <p className="font-display font-bold text-lg text-slate-900">
                    ₹{ord.totalAmount.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-slate-400">{ord.orderSource}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(ord)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold hover:bg-slate-50"
                >
                  GST Invoice
                </button>
                <Link
                  href={`/track-order?id=${encodeURIComponent(ord.orderId)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-brand-600 text-white text-xs font-semibold transition-colors"
                >
                  Track <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {invoiceOrder && (
        <GSTInvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
      )}
    </div>
  );
}
