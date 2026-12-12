"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Order, Product, PublicCustomerAccount } from "@/types/ecommerce";
import { ProductCard } from "@/components/shop/ProductCard";
import { GoogleSignInButton } from "@/components/account/GoogleSignInButton";
import { GSTInvoiceModal } from "@/components/orders/GSTInvoiceModal";

type AccountTab = "profile" | "addresses" | "orders" | "wishlist";

export default function AccountPage() {
  const {
    customer,
    customerOrders,
    authLoading,
    loginCustomer,
    logoutCustomer,
    wishlist,
    saveCustomerAddress,
    removeCustomerAddress,
    updateCustomerProfile,
    showToast,
  } = useStore();

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AccountTab>("profile");
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Profile edit states
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Add Address states
  const [addrLabel, setAddrLabel] = useState<"Home" | "Office" | "Other">("Home");
  const [addrLine, setAddrLine] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPin, setAddrPin] = useState("");

  useEffect(() => {
    if (customer) {
      setEditName(customer.name || "");
      setEditPhone(customer.phone || "");
    }
  }, [customer]);

  useEffect(() => {
    if (wishlist.length === 0) {
      setWishlistProducts([]);
      return;
    }
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        setWishlistProducts(
          (data.products || []).filter((p: Product) => wishlist.includes(p.id))
        );
      })
      .catch(() => {});
  }, [wishlist]);

  const handleGoogleSuccess = useCallback(
    (acct: PublicCustomerAccount, orders: Order[], isNew?: boolean) => {
      loginCustomer(acct, orders);
      showToast(
        isNew
          ? "Google account connected & saved to Sinchi database!"
          : "Welcome back! Loaded your saved addresses & orders."
      );
    },
    [loginCustomer, showToast]
  );

  const handleGoogleError = useCallback(
    (msg: string) => {
      showToast(msg, "error");
    },
    [showToast]
  );

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    try {
      const res = await fetch("/api/auth/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(
          authMode === "login"
            ? { action: "login", email, password }
            : { action: "register", name, email, phone, password }
        ),
      });
      const data = await res.json();
      if (!res.ok || !data.customer) {
        showToast(data.error || "Authentication failed", "error");
      } else {
        loginCustomer(data.customer, data.orders || []);
      }
    } catch {
      showToast("Network error during authentication", "error");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateCustomerProfile({ name: editName, phone: editPhone });
  };

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast("Password must be at least 6 characters", "error");
      return;
    }
    const res = await fetch("/api/auth/credentials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ action: "setPassword", password: newPassword }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("Password credential saved! You can now log in with email & password too.");
      setNewPassword("");
    } else {
      showToast(data.error || "Could not save password", "error");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;
    await saveCustomerAddress({
      fullName: customer.name,
      phone: customer.phone || editPhone || "+91",
      email: customer.email,
      addressLine1: addrLine,
      city: addrCity,
      state: addrState,
      pincode: addrPin,
      label: addrLabel,
    });
    setAddrLine("");
    setAddrCity("");
    setAddrState("");
    setAddrPin("");
  };

  if (authLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center text-sm text-slate-500">
        Checking your Sinchi.shop session...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      {!customer ? (
        <div className="max-w-md mx-auto rounded-3xl border border-slate-100 bg-white p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 mx-auto flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {authMode === "login" ? "Sign In to Your Window" : "Create Customer Account"}
            </h1>
            <p className="text-xs text-slate-500">
              Access your personal saved addresses, order history &amp; wishlist. Existing users
              can sign in with Google or saved credentials.
            </p>
          </div>

          {/* Official Google Identity Services Sign-In */}
          <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-2">
            <GoogleSignInButton
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
            />
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Or use credentials
            </span>
            <div className="border-t border-slate-200 w-full" />
          </div>

          {/* Toggle Login / Register */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setAuthMode("login")}
              className={`py-2 rounded-lg transition-all ${
                authMode === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              Existing User Login
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("register")}
              className={`py-2 rounded-lg transition-all ${
                authMode === "register" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              New Registration
            </button>
          </div>

          <form onSubmit={handleCredentialSubmit} className="space-y-3.5">
            {authMode === "register" && (
              <>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name *"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Mobile Number (+91 ...) *"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </>
            )}

            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address *"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 chars) *"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-lg shadow-brand-600/20 disabled:opacity-60"
            >
              {authBusy
                ? "Authenticating..."
                : authMode === "login"
                ? "Sign In with Credentials"
                : "Create Account & Save to DB"}
            </button>
          </form>
        </div>
      ) : (
        /* Per-User Isolated Personal Account Window */
        <div className="space-y-8">
          {/* Header Banner */}
          <div className="rounded-3xl bg-[#0e0d1b] text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-4">
              {customer.avatarUrl ? (
                <img
                  src={customer.avatarUrl}
                  alt={customer.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-brand-400"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-brand-600 flex items-center justify-center font-display font-bold text-xl">
                  {customer.name[0]?.toUpperCase()}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold">{customer.name}</h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {customer.authProvider === "google" ? "Google Auth" : "Verified Account"}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  {customer.email} {customer.phone ? `• ${customer.phone}` : ""} • ID:{" "}
                  <span className="font-mono text-brand-300">{customer.id}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/checkout"
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-semibold"
              >
                Go to Checkout
              </Link>
              <button
                type="button"
                onClick={logoutCustomer}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Personal Workspace Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: "profile", label: "Profile & Credentials", icon: ShieldCheck },
              {
                id: "addresses",
                label: `Saved Addresses (${customer.addresses.length})`,
                icon: MapPin,
              },
              {
                id: "orders",
                label: `My Orders (${customerOrders.length})`,
                icon: Package,
              },
              {
                id: "wishlist",
                label: `Wishlist (${wishlistProducts.length})`,
                icon: Heart,
              },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as AccountTab)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? "bg-brand-600 text-white shadow-md"
                      : "bg-white border border-slate-200 text-slate-700 hover:border-brand-300"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: PROFILE & CREDENTIALS */}
          {activeTab === "profile" && (
            <div className="grid lg:grid-cols-2 gap-6">
              <form
                onSubmit={handleSaveProfile}
                className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm space-y-4"
              >
                <h2 className="font-display font-bold text-lg text-slate-900">
                  Personal Details (Saved in Database)
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Email (Primary Login Key)
                  </label>
                  <input
                    disabled
                    value={customer.email}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-100 bg-slate-50 text-sm text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Mobile Number (for Courier &amp; WhatsApp Updates)
                  </label>
                  <input
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
                >
                  Save Profile Changes
                </button>
              </form>

              <form
                onSubmit={handleSetPassword}
                className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm space-y-4"
              >
                <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-brand-600" />
                  Login Password Credential
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Set or update a password for <strong>{customer.email}</strong> so you can sign
                  in either via Google Auth OR via email &amp; password credentials anytime.
                </p>
                <input
                  type="password"
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 characters)"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-brand-600 text-white text-xs font-semibold transition-colors"
                >
                  Save Password Credential
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: SAVED ADDRESSES */}
          {activeTab === "addresses" && (
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                <h2 className="font-display font-bold text-lg text-slate-900">
                  My Saved Delivery Addresses
                </h2>
                {customer.addresses.length === 0 ? (
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 text-sm text-slate-500">
                    No addresses saved yet. Add one on the right for 1-click checkout.
                  </div>
                ) : (
                  customer.addresses.map((a, idx) => (
                    <div
                      key={`${a.addressLine1}-${idx}`}
                      className="p-4 rounded-2xl border border-slate-100 bg-white shadow-sm flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1 text-xs">
                        <span className="px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 font-bold">
                          {a.label || "Home"}
                        </span>
                        <p className="font-semibold text-sm text-slate-900 pt-1">
                          {a.addressLine1}
                        </p>
                        <p className="text-slate-600">
                          {a.city}, {a.state} - {a.pincode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCustomerAddress(idx)}
                        className="p-2 text-slate-400 hover:text-rose-600"
                        aria-label="Remove address"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleAddAddress}
                className="lg:col-span-5 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm space-y-3.5"
              >
                <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-brand-600" />
                  Add New Address
                </h3>
                <div className="flex gap-2">
                  {(["Home", "Office", "Other"] as const).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setAddrLabel(lbl)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        addrLabel === lbl
                          ? "bg-brand-600 text-white border-brand-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <input
                  required
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  placeholder="House / Flat / Street Address *"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="City *"
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    required
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    placeholder="State *"
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    required
                    maxLength={6}
                    value={addrPin}
                    onChange={(e) => setAddrPin(e.target.value)}
                    placeholder="PIN *"
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-brand-600 text-white text-xs font-semibold transition-colors"
                >
                  Save Address to Account
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: MY ORDERS (ONLY THIS USER'S ORDERS) */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-lg text-slate-900">
                Your Personal Order History ({customerOrders.length})
              </h2>
              {customerOrders.length === 0 ? (
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-10 text-center space-y-3">
                  <p className="text-sm text-slate-600">
                    You haven&apos;t placed an order with <strong>{customer.email}</strong> yet.
                  </p>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold"
                  >
                    Start Shopping <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                customerOrders.map((ord) => (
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
                        Date: {ord.createdAt.slice(0, 10)} • Ref: {ord.transactionId} • AWB:{" "}
                        {ord.awbNumber}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display font-bold text-lg text-slate-900 mr-2">
                        ₹{ord.totalAmount.toLocaleString("en-IN")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(ord)}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold hover:bg-slate-50"
                      >
                        GST Invoice
                      </button>
                      <Link
                        href={`/track-order?id=${encodeURIComponent(ord.orderId)}`}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-900 hover:bg-brand-600 text-white text-xs font-semibold"
                      >
                        Track <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 4: WISHLIST */}
          {activeTab === "wishlist" && (
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900 mb-4">
                My Wishlist ({wishlistProducts.length})
              </h2>
              {wishlistProducts.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No items saved yet. Tap the heart icon on any product to save it here.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {invoiceOrder && (
        <GSTInvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
      )}
    </div>
  );
}
