"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Lock,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  CategoryInfo,
  CategorySlug,
  Order,
  OrderStatus,
  Product,
} from "@/types/ecommerce";
import { useStore } from "@/context/StoreContext";
import { GSTInvoiceModal } from "@/components/orders/GSTInvoiceModal";

interface ErpData {
  orders: Order[];
  products: Product[];
  categories: CategoryInfo[];
}

export function buildOrderWhatsAppUrl(order: Order): string {
  const itemsText = order.items
    .map((i) => `- ${i.name} (SKU: ${i.skuId}) x${i.quantity} = Rs.${i.unitPrice * i.quantity}`)
    .join("\n");
  const codNote =
    order.paymentMethod === "Cash on Delivery (₹80 Advance)"
      ? `\nAdvance Paid: Rs.${order.advancePaidAmount ?? 80} | COD Balance: Rs.${order.codRemainingAmount ?? Math.max(0, order.totalAmount - 80)}`
      : "";
  const msg =
    `*New Order - Sinchi.shop*\n` +
    `Order ID: ${order.orderId}\n` +
    `Customer: ${order.customerName} (${order.customerPhone})\n` +
    `Address: ${order.deliveryAddress.addressLine1}, ${order.deliveryAddress.city}, ${order.deliveryAddress.state} - ${order.deliveryAddress.pincode}\n` +
    `Payment: ${order.paymentMethod} (${order.paymentStatus})\n` +
    `Txn/UTR: ${order.transactionId}${codNote}\n\n` +
    `*Items:*\n${itemsText}\n\n` +
    `*Total: Rs.${order.totalAmount}*`;

  return `https://wa.me/918178113522?text=${encodeURIComponent(msg)}`;
}

export function AdminDashboardClient() {
  const { showToast } = useStore();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [tab, setTab] = useState<"products" | "orders">("products");
  const [data, setData] = useState<ErpData | null>(null);
  const [loading, setLoading] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Add New Product Form
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CategorySlug>("religious-idols");
  const [mrp, setMrp] = useState("1999");
  const [sellingPrice, setSellingPrice] = useState("1199");
  const [stockQuantity, setStockQuantity] = useState("25");
  const [imageUrl, setImageUrl] = useState("/images/products/idol-ganesha.jpg");
  const [outOfStock, setOutOfStock] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/erp", { credentials: "include" });
      if (res.status === 401) {
        setUnlocked(false);
        setData(null);
        return;
      }
      const json = await res.json();
      setData({
        orders: json.orders || [],
        products: json.products || [],
        categories: json.categories || [],
      });
    } catch {
      showToast("Failed to load admin data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch("/api/admin/auth", { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (json.authenticated) {
          setUnlocked(true);
          if (json.email) setAdminEmail(json.email);
          loadData();
        }
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: adminEmail.trim(), password: adminPassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.authenticated) {
        setAuthError(json.error || "Invalid admin credentials");
      } else {
        setUnlocked(true);
        setAdminPassword("");
        showToast("Signed in to Admin Panel");
        loadData();
      }
    } catch {
      setAuthError("Network error authenticating admin");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAdminLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE", credentials: "include" });
    setUnlocked(false);
    setData(null);
    setAdminPassword("");
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = outOfStock ? 0 : Number(stockQuantity || 0);
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        name: name.trim(),
        category,
        mrp: Number(mrp),
        sellingPrice: Number(sellingPrice),
        stockQuantity: qty,
        status: qty === 0 ? "out_of_stock" : "active",
        images: [imageUrl.trim() || "/images/products/merch-lamp.jpg"],
      }),
    });
    if (res.ok) {
      showToast("Product added & live on website!");
      setName("");
      setOutOfStock(false);
      loadData();
    } else {
      showToast("Failed to add product", "error");
    }
  };

  const handleToggleStock = async (p: Product) => {
    const nextQty = p.stockQuantity > 0 ? 0 : 25;
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        ...p,
        stockQuantity: nextQty,
        status: nextQty === 0 ? "out_of_stock" : "active",
      }),
    });
    if (res.ok) {
      showToast(nextQty === 0 ? `${p.name} marked Out of Stock` : `${p.name} marked In Stock`);
      loadData();
    }
  };

  const handlePriceUpdate = async (p: Product, newPrice: number) => {
    if (!Number.isFinite(newPrice) || newPrice <= 0) return;
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ ...p, sellingPrice: newPrice }),
    });
    if (res.ok) {
      showToast(`Updated price to ₹${newPrice}`);
      loadData();
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) {
      showToast("Product deleted", "info");
      loadData();
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, actor: "Admin" }),
    });
    if (res.ok) {
      showToast(`Order ${orderId} updated to ${status}`);
      loadData();
    }
  };

  if (checkingAuth) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center text-sm text-slate-500">
        Verifying admin session...
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <form
          onSubmit={handleAdminLogin}
          className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl space-y-5"
        >
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#0e0d1b] text-white mx-auto flex items-center justify-center shadow-lg">
              <Lock className="w-7 h-7 text-brand-400" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Admin Sign In
            </h1>
            <p className="text-xs text-slate-500">
              Sinchi Global Enterprises • Manage Products, Prices &amp; Orders
            </p>
          </div>

          <div className="space-y-3">
            <input
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="Admin Email ID"
              className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
            />
            <input
              type="password"
              required
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Admin Password"
              className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>

          {authError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={authSubmitting}
            className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-lg"
          >
            {authSubmitting ? "Signing In..." : "Sign In to Admin Panel"}
          </button>
        </form>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-sm text-slate-500">
        Loading products &amp; orders...
      </div>
    );
  }

  return (
    <div className="bg-slate-50/70 min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Clean Header */}
        <div className="rounded-2xl bg-[#0e0d1b] text-white p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold">
              Sinchi.shop Admin Panel
            </h1>
            <p className="text-xs text-slate-300">
              Add products, update prices / out-of-stock, and send orders to WhatsApp
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold"
            >
              <Lock className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Clean 2-Tab Switcher */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("products")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold ${
              tab === "products"
                ? "bg-brand-600 text-white shadow"
                : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            <Box className="w-4 h-4" />
            Products &amp; Prices ({data.products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold ${
              tab === "orders"
                ? "bg-brand-600 text-white shadow"
                : "bg-white border border-slate-200 text-slate-700"
            }`}
          >
            <Package className="w-4 h-4" />
            Orders &amp; WhatsApp ({data.orders.length})
          </button>
        </div>

        {/* TAB 1: ADD PRODUCT, PRICE & OUT OF STOCK */}
        {tab === "products" && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddProduct}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4"
            >
              <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-brand-600" />
                Add New Product (Live on Website)
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Product Name *"
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategorySlug)}
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {data.categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Image URL (e.g. /images/products/idol-ganesha.jpg)"
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="number"
                  required
                  value={mrp}
                  onChange={(e) => setMrp(e.target.value)}
                  placeholder="MRP ₹"
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="number"
                  required
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  placeholder="Selling Price ₹ *"
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="number"
                  required={!outOfStock}
                  disabled={outOfStock}
                  value={outOfStock ? "0" : stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  placeholder="Stock Qty"
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm disabled:bg-slate-100"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={outOfStock}
                    onChange={(e) => setOutOfStock(e.target.checked)}
                    className="accent-rose-600"
                  />
                  Mark as Out of Stock immediately
                </label>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
                >
                  Add Product to Storefront
                </button>
              </div>
            </form>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-3">Product</th>
                    <th className="py-3 pr-3">Category</th>
                    <th className="py-3 pr-3">Selling Price (₹)</th>
                    <th className="py-3 pr-3">Availability</th>
                    <th className="py-3">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={p.images[0]}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover bg-slate-100"
                          />
                          <div>
                            <p className="font-semibold text-slate-900 max-w-[260px] truncate">
                              {p.name}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">{p.skuId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3 capitalize">
                        {p.category.replace("-", " ")}
                      </td>
                      <td className="py-3 pr-3">
                        <input
                          key={`${p.id}-${p.sellingPrice}`}
                          type="number"
                          defaultValue={p.sellingPrice}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val !== p.sellingPrice) handlePriceUpdate(p, val);
                          }}
                          className="w-24 h-8 px-2 rounded-lg border border-slate-200 font-bold text-slate-900"
                        />
                      </td>
                      <td className="py-3 pr-3">
                        <button
                          type="button"
                          onClick={() => handleToggleStock(p)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                            p.stockQuantity === 0
                              ? "bg-rose-100 text-rose-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {p.stockQuantity === 0
                            ? "Out of Stock (Click to Restock)"
                            : `In Stock (${p.stockQuantity})`}
                        </button>
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS & WHATSAPP */}
        {tab === "orders" && (
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 pr-3">Order ID</th>
                  <th className="py-3 pr-3">Customer</th>
                  <th className="py-3 pr-3">Ordered Products</th>
                  <th className="py-3 pr-3">Amount &amp; Payment</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.orders.map((ord) => (
                  <tr key={ord.orderId} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-3">
                      <p className="font-mono font-bold text-brand-700">{ord.orderId}</p>
                      <p className="text-slate-400">{ord.createdAt.slice(0, 10)}</p>
                    </td>
                    <td className="py-3.5 pr-3">
                      <p className="font-semibold text-slate-900">{ord.customerName}</p>
                      <p className="text-slate-500">{ord.customerPhone}</p>
                    </td>
                    <td className="py-3.5 pr-3 max-w-[240px]">
                      {ord.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}
                    </td>
                    <td className="py-3.5 pr-3">
                      <p className="font-display font-bold text-sm">
                        ₹{ord.totalAmount.toLocaleString("en-IN")}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {ord.paymentMethod} ({ord.paymentStatus})
                      </p>
                    </td>
                    <td className="py-3.5 pr-3">
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(ord.orderId, e.target.value as OrderStatus)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold"
                      >
                        {[
                          "Pending",
                          "Confirmed",
                          "Packed",
                          "Shipped",
                          "Out for Delivery",
                          "Delivered",
                          "Cancelled",
                          "Returned",
                          "RTO",
                        ].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 space-x-2 whitespace-nowrap">
                      <a
                        href={buildOrderWhatsAppUrl(ord)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(ord)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-brand-600"
                      >
                        Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {invoiceOrder && (
        <GSTInvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
      )}
    </div>
  );
}
