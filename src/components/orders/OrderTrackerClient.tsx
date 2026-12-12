"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  FileText,
  Package,
  PackageCheck,
  RotateCcw,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import { Order } from "@/types/ecommerce";
import { GSTInvoiceModal } from "./GSTInvoiceModal";
import { useStore } from "@/context/StoreContext";

const SAMPLE_IDS = ["SGE-2026-1001", "SGE-2026-1002", "SGE-2026-1003", "SGE-2026-1004"];
const PROGRESS_STEPS = ["Pending", "Confirmed", "Shipped", "Out for Delivery", "Delivered"];

export function OrderTrackerClient({ initialId = "" }: { initialId?: string }) {
  const { showToast } = useStore();
  const [query, setQuery] = useState(initialId || "SGE-2026-1002");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);

  const [returnOpen, setReturnOpen] = useState(false);
  const [returnType, setReturnType] = useState<"Return" | "Replacement">("Replacement");
  const [returnReason, setReturnReason] = useState("");

  const lookupOrder = async (targetId: string) => {
    const clean = targetId.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Failed to fetch order details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    lookupOrder(initialId || "SGE-2026-1002");
  }, [initialId]);

  const handleCancelOrder = async () => {
    if (!order) return;
    const res = await fetch(`/api/orders/${encodeURIComponent(order.orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "Cancelled",
        location: "Customer Portal",
        note: "Order cancelled by customer",
        actor: order.customerName,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setOrder(data.order);
      showToast(`Order ${order.orderId} cancelled`, "info");
    }
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !returnReason.trim()) return;
    const firstItem = order.items[0];
    const res = await fetch("/api/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: order.orderId,
        skuId: firstItem.skuId,
        productName: firstItem.name,
        customerName: order.customerName,
        reason: returnReason,
        type: returnType,
        pickupStatus: "Scheduled",
        approvalStatus: "Pending",
        replacementStatus: returnType === "Replacement" ? "Not Requested" : "Not Requested",
        refundAmount: returnType === "Return" ? order.totalAmount : 0,
        customerImages: [],
      }),
    });
    if (res.ok) {
      showToast(`${returnType} request submitted for ${order.orderId}`);
      setReturnOpen(false);
      setReturnReason("");
      lookupOrder(order.orderId);
    }
  };

  const stepIndex = order
    ? Math.max(
        0,
        PROGRESS_STEPS.findIndex(
          (s) => s.toLowerCase() === order.status.toLowerCase()
        )
      )
    : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Real-Time Shipment &amp; Payment Lookup
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Track Your Sinchi.shop Order
        </h1>
        <p className="text-sm text-slate-500">
          Enter your permanent Order ID (e.g. <span className="font-mono font-semibold">SGE-2026-1002</span>),
          AWB number, or Razorpay payment ID to inspect live order details.
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookupOrder(query);
        }}
        className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Order ID (e.g. SGE-2026-1001) or AWB..."
            className="w-full h-12 pl-4 pr-10 rounded-2xl border border-slate-200 bg-white text-sm font-mono focus:outline-none focus:border-brand-500 shadow-sm"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="h-12 px-7 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-lg shadow-brand-600/20"
        >
          {loading ? "Searching..." : "Track Order"}
        </button>
      </form>

      {/* Quick Demo IDs */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="text-slate-400">Quick sample IDs:</span>
        {SAMPLE_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setQuery(id);
              lookupOrder(id);
            }}
            className="px-3 py-1 rounded-full bg-slate-100 hover:bg-brand-50 hover:text-brand-700 font-mono font-semibold text-slate-700 transition-colors"
          >
            {id}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      {order && (
        <div className="rounded-3xl border border-slate-100 bg-white shadow-xl p-6 sm:p-8 space-y-8">
          {/* Top Metadata */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-2xl text-slate-900">
                  {order.orderId}
                </span>
                <span className="px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
                  {order.status}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                  Source: {order.orderSource}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                Placed on {order.createdAt.slice(0, 10)} • Expected Delivery:{" "}
                <strong className="text-slate-800">{order.expectedDeliveryDate}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowInvoice(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800"
              >
                <FileText className="w-4 h-4 text-brand-600" />
                GST Invoice
              </button>
              {(order.status === "Pending" || order.status === "Confirmed") && (
                <button
                  type="button"
                  onClick={handleCancelOrder}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700"
                >
                  <XCircle className="w-4 h-4" />
                  Cancel Order
                </button>
              )}
              {(order.status === "Delivered" || order.status === "Shipped") && (
                <button
                  type="button"
                  onClick={() => setReturnOpen(!returnOpen)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-800"
                >
                  <RotateCcw className="w-4 h-4" />
                  Return / Replace
                </button>
              )}
            </div>
          </div>

          {/* Return Form Drawer */}
          {returnOpen && (
            <form
              onSubmit={handleSubmitReturn}
              className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-3"
            >
              <h3 className="font-semibold text-sm text-slate-900">
                Submit Return or Replacement Request
              </h3>
              <div className="flex gap-3">
                {(["Replacement", "Return"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setReturnType(t)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold border ${
                      returnType === t
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <input
                required
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Reason (e.g. Damaged packaging, size exchange)..."
                className="w-full h-10 px-3 rounded-xl border border-amber-200 bg-white text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
              >
                Submit Request
              </button>
            </form>
          )}

          {/* Shipment Stepper */}
          {order.status !== "Cancelled" && order.status !== "Returned" && order.status !== "RTO" && (
            <div className="grid grid-cols-5 gap-2">
              {PROGRESS_STEPS.map((step, i) => {
                const done = i <= stepIndex;
                return (
                  <div key={step} className="text-center space-y-2">
                    <div
                      className={`h-2 rounded-full transition-colors ${
                        done ? "bg-brand-600" : "bg-slate-200"
                      }`}
                    />
                    <span
                      className={`block text-[11px] font-semibold ${
                        done ? "text-brand-700" : "text-slate-400"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Details Grid */}
          <div className="grid md:grid-cols-3 gap-5 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5">
              <p className="font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-brand-600" />
                Courier &amp; AWB
              </p>
              <p className="font-semibold text-sm text-slate-900">{order.shippingPartner}</p>
              <p className="font-mono text-slate-600">AWB: {order.awbNumber}</p>
              <p className="text-slate-500">
                To: {order.deliveryAddress.city}, {order.deliveryAddress.state} ({order.deliveryAddress.pincode})
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5">
              <p className="font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Payment &amp; UTR
              </p>
              <p className="font-semibold text-sm text-slate-900">{order.paymentMethod}</p>
              <p className="text-slate-600">Status: <strong>{order.paymentStatus}</strong></p>
              <p className="font-mono text-slate-600">Ref: {order.transactionId}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5">
              <p className="font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-saffron-500" />
                Order Value
              </p>
              <p className="font-display font-bold text-lg text-slate-900">
                ₹{order.totalAmount.toLocaleString("en-IN")}
              </p>
              <p className="text-slate-500">
                Includes ₹{order.gstAmount} GST • Discount: ₹{order.discountAmount}
              </p>
              {order.paymentMethod === "Cash on Delivery (₹80 Advance)" && (
                <p className="text-amber-800 font-semibold">
                  Advance Paid: ₹{order.advancePaidAmount ?? 80} • Balance COD: ₹
                  {(order.codRemainingAmount ?? Math.max(0, order.totalAmount - 80)).toLocaleString("en-IN")}
                </p>
              )}
            </div>
          </div>

          {/* Items Ordered */}
          <div>
            <h3 className="font-display font-bold text-sm text-slate-900 mb-3">
              Items in this Order
            </h3>
            <div className="space-y-2.5">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.skuId}-${idx}`}
                  className="flex items-center gap-4 p-3 rounded-2xl border border-slate-100"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover bg-slate-50"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-900 truncate">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      Product ID: {item.productId} • SKU: {item.skuId} • Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-sm text-slate-900">
                    ₹{(item.unitPrice * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Tracking Timeline */}
          <div>
            <h3 className="font-display font-bold text-sm text-slate-900 mb-4 flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-brand-600" />
              Shipment Activity Log
            </h3>
            <div className="space-y-4 border-l-2 border-brand-200 pl-5 ml-2">
              {[...order.timeline].reverse().map((ev, i) => (
                <div key={`${ev.timestamp}-${i}`} className="relative">
                  <span className="w-3 h-3 rounded-full bg-brand-600 ring-4 ring-brand-50 absolute -left-[27px] top-1" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-sm text-slate-900">{ev.status}</p>
                    <span className="text-[11px] font-mono text-slate-400">
                      {new Date(ev.timestamp).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{ev.description}</p>
                  <p className="text-[11px] text-slate-400">{ev.location}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showInvoice && order && (
        <GSTInvoiceModal order={order} onClose={() => setShowInvoice(false)} />
      )}
    </div>
  );
}
