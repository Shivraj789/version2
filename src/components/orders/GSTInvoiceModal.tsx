"use client";

import React from "react";
import { Printer, X } from "lucide-react";
import { Order } from "@/types/ecommerce";

interface GSTInvoiceModalProps {
  order: Order;
  onClose: () => void;
}

export function GSTInvoiceModal({ order, onClose }: GSTInvoiceModalProps) {
  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden my-8">
        {/* Toolbar */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between no-print">
          <h3 className="font-display font-bold text-sm">
            Tax Invoice — {order.orderId}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-xs font-semibold"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Content */}
        <div className="p-8 space-y-6 text-slate-900 text-xs sm:text-sm">
          <div className="flex flex-wrap justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <h2 className="font-display font-bold text-2xl text-brand-700">
                SINCHI GLOBAL ENTERPRISES
              </h2>
              <p className="text-slate-600 mt-1">Domain: sinchi.shop • Phone: +91 8178113522</p>
              <p className="text-slate-500">Email: sinchiglobal@sinchi.shop • GSTIN: 07AABCS9981K1Z4</p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded bg-slate-100 font-bold text-xs uppercase">
                Tax Invoice
              </span>
              <p className="mt-2 font-mono font-bold">Order ID: {order.orderId}</p>
              <p className="text-slate-500">Date: {order.createdAt.slice(0, 10)}</p>
              <p className="text-slate-500">AWB: {order.awbNumber}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-2xl">
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Billed &amp; Shipped To</p>
              <p className="font-bold mt-1">{order.deliveryAddress.fullName}</p>
              <p>{order.deliveryAddress.addressLine1}</p>
              <p>
                {order.deliveryAddress.city}, {order.deliveryAddress.state} -{" "}
                {order.deliveryAddress.pincode}
              </p>
              <p>Phone: {order.customerPhone}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Payment &amp; Dispatch</p>
              <p className="mt-1">Method: <strong>{order.paymentMethod}</strong></p>
              <p>Status: <strong>{order.paymentStatus}</strong></p>
              <p>Txn / UTR ID: <strong className="font-mono">{order.transactionId}</strong></p>
              <p>Courier: <strong>{order.shippingPartner}</strong></p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2">Product &amp; SKU</th>
                  <th className="py-2">HSN</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">GST %</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items.map((item, i) => (
                  <tr key={`${item.skuId}-${i}`}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-xs text-slate-400">SKU: {item.skuId}</p>
                    </td>
                    <td className="py-3 font-mono text-xs">{item.hsnCode}</td>
                    <td className="py-3 text-center">{item.quantity}</td>
                    <td className="py-3 text-right">{item.gstRate}%</td>
                    <td className="py-3 text-right font-semibold">
                      ₹{(item.unitPrice * item.quantity).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 pt-4 flex flex-col items-end space-y-1.5">
            <div className="flex justify-between w-64 text-slate-600">
              <span>Subtotal:</span>
              <span>₹{order.subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between w-64 text-slate-600">
              <span>Included GST (CGST + SGST):</span>
              <span>₹{order.gstAmount.toLocaleString("en-IN")}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between w-64 text-emerald-600">
                <span>Discount ({order.couponCode}):</span>
                <span>-₹{order.discountAmount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between w-64 text-slate-600">
              <span>Shipping:</span>
              <span>{order.shippingCharge === 0 ? "FREE" : `₹${order.shippingCharge}`}</span>
            </div>
            <div className="flex justify-between w-64 font-display font-bold text-lg border-t border-slate-200 pt-2">
              <span>Grand Total:</span>
              <span>₹{order.totalAmount.toLocaleString("en-IN")}</span>
            </div>
            {order.paymentMethod === "Cash on Delivery (₹80 Advance)" && (
              <>
                <div className="flex justify-between w-64 text-emerald-700 font-semibold">
                  <span>Advance Paid (Razorpay):</span>
                  <span>-₹{(order.advancePaidAmount ?? 80).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between w-64 font-bold text-amber-800">
                  <span>COD Balance Due:</span>
                  <span>
                    ₹{(order.codRemainingAmount ?? Math.max(0, order.totalAmount - 80)).toLocaleString("en-IN")}
                  </span>
                </div>
              </>
            )}
          </div>

          <p className="text-[11px] text-slate-400 border-t border-slate-100 pt-4 text-center">
            This is a computer-generated GST invoice for Sinchi Global Enterprises (sinchi.shop).
          </p>
        </div>
      </div>
    </div>
  );
}
