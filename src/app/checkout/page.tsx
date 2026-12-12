
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  CreditCard,
  MapPin,
  MessageCircle,
  PackageSearch,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";

import { useStore } from "@/context/StoreContext";
import {
  DeliveryAddress,
  Order,
  PaymentMethod,
} from "@/types/ecommerce";
import { GSTInvoiceModal } from "@/components/orders/GSTInvoiceModal";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on?: (
        event: string,
        cb: (resp: { error?: { description?: string } }) => void
      ) => void;
    };
  }
}

function loadRazorpayCheckout(): Promise<boolean> {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }

  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    clearCart,
    customer,
    refreshAuth,
    showToast,
  } = useStore();

  // Customer details
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address1, setAddress1] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [saveAddress, setSaveAddress] = useState(true);

  // Coupon
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  // Razorpay only
  const [paymentMethod] = useState<PaymentMethod>("Razorpay / Card");
  const [submitting, setSubmitting] = useState(false);

  // Order
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);

  // Load saved customer information
  useEffect(() => {
    if (!customer) return;

    setFullName((prev) => prev || customer.name || "");
    setPhone((prev) => prev || customer.phone || "");
    setEmail((prev) => prev || customer.email || "");

    const firstAddr = customer.addresses?.[0];

    if (firstAddr) {
      setAddress1((prev) => prev || firstAddr.addressLine1 || "");
      setCity((prev) => prev || firstAddr.city || "");
      setStateName((prev) => prev || firstAddr.state || "");
      setPincode((prev) => prev || firstAddr.pincode || "");
    }
  }, [customer]);

  // Load Razorpay SDK
  useEffect(() => {
    loadRazorpayCheckout();
  }, []);

  // Pricing
  const shippingCharge =
    cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 59;

  const finalTotal = Math.max(
    0,
    cartSubtotal - discountAmount + shippingCharge
  );

  // Apply saved address
  const applySavedAddress = (addr: DeliveryAddress) => {
    setFullName(addr.fullName || customer?.name || "");
    setPhone(addr.phone || customer?.phone || "");
    setEmail(addr.email || customer?.email || "");

    setAddress1(addr.addressLine1);
    setCity(addr.city);
    setStateName(addr.state);
    setPincode(addr.pincode);

    showToast(
      `Selected ${addr.label || "Saved"} address`,
      "info"
    );
  };

  // Coupon validation
  const applyCoupon = async () => {
    if (!couponInput.trim() || couponLoading) return;

    setCouponLoading(true);
    setCouponMsg(null);

    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "validate",
          code: couponInput.trim(),
          subtotal: cartSubtotal,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.valid) {
        setCouponMsg(data.error || "Invalid coupon");
        setAppliedCoupon(null);
        setDiscountAmount(0);
      } else {
        setAppliedCoupon(data.coupon.code);
        setDiscountAmount(data.discount);

        setCouponMsg(
          `Applied ${data.coupon.code}: Saved ₹${data.discount}`
        );

        showToast("Coupon applied successfully!");
      }
    } catch {
      setCouponMsg("Could not validate coupon");
      setAppliedCoupon(null);
      setDiscountAmount(0);
    } finally {
      setCouponLoading(false);
    }
  };

  // Build order payload
  const buildOrderPayload = () => ({
    customerId: customer?.id,
    customerName: fullName,
    customerPhone: phone,
    customerEmail: email,

    saveAddressToAccount: Boolean(customer && saveAddress),

    deliveryAddress: {
      fullName,
      phone,
      email,
      addressLine1: address1,
      city,
      state: stateName,
      pincode,
      label: "Home" as const,
    },

    items: cart.map((item) => ({
      productId: item.productId,
      skuId: item.skuId,
      name: item.name,
      image: item.image,
      quantity: item.quantity,
      mrp: item.mrp,
      unitPrice: item.sellingPrice,
      purchasePrice: item.purchasePrice,
      gstRate: item.gstRate,
      hsnCode: item.hsnCode,
      selectedColor: item.selectedColor,
      selectedSize: item.selectedSize,
    })),

    couponCode: appliedCoupon || undefined,
    discountAmount,
    shippingCharge,
    orderSource: "Sinchi.shop" as const,
  });

  // Finalize order after backend verification
  const finalizePlacedOrder = (order: Order) => {
    try {
      const previousIds = JSON.parse(
        localStorage.getItem("sinchi_my_order_ids") || "[]"
      );

      localStorage.setItem(
        "sinchi_my_order_ids",
        JSON.stringify([order.orderId, ...previousIds])
      );
    } catch {
      // Order can still be displayed if local storage fails.
    }

    setPlacedOrder(order);
    clearCart();
    refreshAuth();

    showToast(`Order ${order.orderId} confirmed!`);
  };

  // Razorpay payment
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cart.length === 0 || submitting) return;

    setCheckoutError(null);
    setSubmitting(true);

    try {
      // Step 1: Load Razorpay
      const sdkOk = await loadRazorpayCheckout();

      if (!sdkOk || !window.Razorpay) {
        throw new Error(
          "Could not load Razorpay. Please check your internet connection."
        );
      }

      // Step 2: Prepare order information & create Razorpay order on backend
      const orderPayload = buildOrderPayload();

      const rzpOrderRes = await fetch(
        "/api/payments/razorpay/order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            totalOrderRupees: finalTotal,
            items: orderPayload.items,
            couponCode: orderPayload.couponCode,
            mode: "full",
          }),
        }
      );

      const rzpOrderData = await rzpOrderRes.json();

      if (
        !rzpOrderRes.ok ||
        (!rzpOrderData.razorpayOrderId &&
          !rzpOrderData.orderlessFallback)
      ) {
        throw new Error(
          rzpOrderData.error || "Failed to initialize payment"
        );
      }

      // Step 4: Configure Razorpay
      const rzpOptions: Record<string, unknown> = {
        key: rzpOrderData.keyId,
        amount: rzpOrderData.amountPaise,
        currency: rzpOrderData.currency || "INR",

        name: "Sinchi Global Enterprises",
        description: "Order Payment - Sinchi.shop",

        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: phone.replace(/[^+\d]/g, ""),
        },

        theme: {
          color: "#5828f5",
        },

        // Step 5: Payment success callback
        handler: async (response: {
          razorpay_order_id?: string;
          razorpay_payment_id: string;
          razorpay_signature?: string;
        }) => {
          try {
            // Step 6: Verify payment on backend
            const verifyRes = await fetch(
              "/api/payments/razorpay/verify",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  ...response,
                  orderlessFallback: Boolean(
                    rzpOrderData.orderlessFallback
                  ),
                  mode: "full",
                  orderPayload,
                }),
              }
            );

            const verifyData = await verifyRes.json();

            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(
                verifyData.error || "Payment verification failed"
              );
            }

            // Step 7: Save and display confirmed order
            finalizePlacedOrder(verifyData.order);
          } catch (error) {
            const msg =
              error instanceof Error
                ? error.message
                : "Payment verification failed";

            setCheckoutError(msg);
            showToast(msg, "error");
          } finally {
            setSubmitting(false);
          }
        },

        // User closes Razorpay popup
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            showToast("Payment cancelled", "info");
          },
        },
      };

      if (rzpOrderData.razorpayOrderId) {
        rzpOptions.order_id = rzpOrderData.razorpayOrderId;
      }

      // Step 8: Open Razorpay
      const razorpay = new window.Razorpay(rzpOptions);

      razorpay.on?.("payment.failed", (response) => {
        const msg =
          response?.error?.description ||
          "Payment failed. Please try again.";

        setCheckoutError(msg);
        showToast(msg, "error");
        setSubmitting(false);
      });

      razorpay.open();
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Unable to process payment";

      setCheckoutError(msg);
      showToast(msg, "error");
      setSubmitting(false);
    }
  };

  // SUCCESS PAGE
  if (placedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-3xl border border-emerald-200 bg-gradient-to-b from-emerald-50/70 to-white p-8 sm:p-10 text-center space-y-6 shadow-xl">

          <div className="w-16 h-16 rounded-full bg-emerald-500 text-white mx-auto flex items-center justify-center shadow-lg">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Order Saved to Sinchi Database
            </p>

            <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
              Thank You, {placedOrder.customerName}!
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Your payment has been verified. Keep your unique
              Order ID safe to track your shipment and download
              your GST invoice.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 max-w-md mx-auto space-y-2">

            <span className="text-xs font-semibold text-slate-400 uppercase">
              Your Permanent Order ID
            </span>

            <div className="flex items-center justify-center gap-2">
              <span className="font-mono font-bold text-2xl text-brand-700">
                {placedOrder.orderId}
              </span>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    placedOrder.orderId
                  );
                  showToast("Order ID copied!");
                }}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-500 pt-1 space-y-1">
              <p>
                Payment:{" "}
                <strong>{placedOrder.paymentMethod}</strong>{" "}
                ({placedOrder.paymentStatus})
              </p>

              <p>
                Transaction ID:{" "}
                <strong className="font-mono">
                  {placedOrder.transactionId}
                </strong>
              </p>

              <p>
                AWB Number:{" "}
                <strong className="font-mono">
                  {placedOrder.awbNumber}
                </strong>
              </p>

              <p>
                Order Total:{" "}
                <strong>
                  ₹{placedOrder.totalAmount.toLocaleString("en-IN")}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">

            <Link
              href={`/track-order?id=${encodeURIComponent(
                placedOrder.orderId
              )}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-lg"
            >
              <PackageSearch className="w-4 h-4" />
              Track Order
            </Link>

            <button
              type="button"
              onClick={() => setShowInvoice(true)}
              className="px-6 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-sm text-slate-800"
            >
              Download GST Invoice
            </button>

            <a
              href={`https://wa.me/918178113522?text=${encodeURIComponent(
                `*New Order - Sinchi.shop*\nOrder ID: ${placedOrder.orderId}\nCustomer: ${placedOrder.customerName} (${placedOrder.customerPhone})\nItems: ${placedOrder.items
                  .map((item) => `${item.name} x${item.quantity}`)
                  .join(", ")}\nPayment: ${placedOrder.paymentMethod} (${placedOrder.transactionId})\nTotal: Rs.${placedOrder.totalAmount}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow"
            >
              <MessageCircle className="w-4 h-4" />
              Send Order on WhatsApp
            </a>

            <Link
              href="/shop"
              className="px-5 py-3 rounded-xl text-sm font-semibold text-brand-700 hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        {showInvoice && (
          <GSTInvoiceModal
            order={placedOrder}
            onClose={() => setShowInvoice(false)}
          />
        )}
      </div>
    );
  }

  // EMPTY CART
  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Your cart is empty
        </h1>

        <p className="text-sm text-slate-500">
          Add products before proceeding to checkout.
        </p>

        <Link
          href="/shop"
          className="inline-flex px-6 py-3 rounded-xl bg-brand-600 text-white text-sm font-semibold"
        >
          Go to Shop
        </Link>
      </div>
    );
  }

  // CHECKOUT PAGE
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

      <h1 className="font-display text-3xl font-bold text-slate-900 mb-2">
        Secure Checkout
      </h1>

      <p className="text-sm text-slate-500 mb-8">
        Complete your delivery details and pay securely through Razorpay.
      </p>

      <form
        onSubmit={handlePlaceOrder}
        className="grid lg:grid-cols-12 gap-8"
      >

        {/* LEFT SIDE */}
        <div className="lg:col-span-7 space-y-6">

          {/* DELIVERY DETAILS */}
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">

            <div className="flex flex-wrap items-center justify-between gap-2">

              <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-brand-600" />
                1. Customer & Delivery Address
              </h2>

              {!customer && (
                <Link
                  href="/account"
                  className="text-xs font-semibold text-brand-600 hover:underline"
                >
                  Sign in to use saved addresses →
                </Link>
              )}
            </div>

            {/* SAVED ADDRESSES */}
            {customer && customer.addresses?.length > 0 && (
              <div className="space-y-2">

                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-600" />
                  Select from your saved addresses:
                </p>

                <div className="flex flex-wrap gap-2">
                  {customer.addresses.map((addr, idx) => (
                    <button
                      key={`${addr.addressLine1}-${idx}`}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className="px-3 py-2 rounded-xl border border-brand-200 bg-brand-50/50 hover:bg-brand-100 text-left text-xs transition-colors"
                    >
                      <span className="font-bold text-brand-700">
                        {addr.label || "Saved"}
                      </span>

                      <span className="text-slate-600 ml-1.5">
                        {addr.addressLine1.slice(0, 26)}...
                        ({addr.pincode})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* INPUT FIELDS */}
            <div className="grid sm:grid-cols-2 gap-4">

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Full Name *
                </label>

                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Shivraj Singh"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Mobile Number *
                </label>

                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Email (for GST Invoice & Order ID) *
                </label>

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="customer@example.com"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  House / Flat / Street Address *
                </label>

                <input
                  required
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                  placeholder="House No., Street, Landmark"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  City *
                </label>

                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="New Delhi"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    State *
                  </label>

                  <input
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="Rajasthan"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    PIN Code *
                  </label>

                  <input
                    required
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="110001"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </div>

            {customer && (
              <label className="flex items-center gap-2 text-xs font-medium text-slate-600 pt-1 cursor-pointer">

                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="accent-brand-600 rounded"
                />

                Save this delivery address to my account ({customer.email})
              </label>
            )}
          </div>

          {/* RAZORPAY PAYMENT */}
          <div className="rounded-3xl border border-brand-200 bg-white p-6 shadow-sm space-y-4">

            <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-600" />
              2. Secure Payment
            </h2>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-brand-50/70 to-white border border-brand-200 space-y-4">

              <div className="flex items-center gap-3">

                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-brand-600" />
                </div>

                <div>
                  <p className="font-bold text-slate-900">
                    Razorpay Secure Checkout
                  </p>

                  <p className="text-xs text-slate-500">
                    Direct online payment
                  </p>
                </div>

                <div className="ml-auto text-xs font-bold text-emerald-600">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>

              <p className="text-sm text-slate-600">
                Pay securely using the available payment methods:
              </p>

              <div className="flex flex-wrap gap-2">
                {[
                  "UPI",
                  "Google Pay",
                  "PhonePe",
                  "Paytm",
                  "Debit Card",
                  "Credit Card",
                  "Net Banking",
                ].map((method) => (
                  <span
                    key={method}
                    className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                  >
                    {method}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 text-emerald-600 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Payment verified securely by Razorpay
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: ORDER SUMMARY */}
        <div className="lg:col-span-5">

          <div className="rounded-3xl border border-slate-100 bg-slate-50/80 p-6 space-y-5 sticky top-24">

            <h2 className="font-display font-bold text-lg text-slate-900">
              Order Summary (
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
              {" "}items)
            </h2>

            {/* PRODUCTS */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">

              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                  className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-100"
                >

                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover bg-slate-50"
                  />

                  <div className="flex-1 min-w-0">

                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {item.name}
                    </p>

                    <p className="text-[11px] text-slate-500">
                      Qty {item.quantity} • {item.selectedColor}
                    </p>
                  </div>

                  <span className="text-xs font-bold text-slate-900">
                    ₹
                    {(
                      item.sellingPrice * item.quantity
                    ).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>

            {/* COUPON */}
            <div className="space-y-2 pt-2 border-t border-slate-200">

              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Tag className="w-3.5 h-3.5 text-brand-600" />
                Have a Discount Coupon?
              </label>

              <div className="flex gap-2">

                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="ENTER COUPON CODE"
                  disabled={couponLoading}
                  className="flex-1 h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm uppercase"
                />

                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={couponLoading || !couponInput.trim()}
                  className="px-4 h-10 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-brand-600 disabled:opacity-50"
                >
                  {couponLoading ? "Checking..." : "Apply"}
                </button>
              </div>

              {couponMsg && (
                <p
                  className={`text-xs font-semibold ${
                    appliedCoupon
                      ? "text-emerald-600"
                      : "text-rose-600"
                  }`}
                >
                  {couponMsg}
                </p>
              )}
            </div>

            {/* PRICE BREAKDOWN */}
            <div className="space-y-2 text-sm pt-2 border-t border-slate-200">

              <div className="flex justify-between text-slate-600">
                <span>Subtotal (incl. GST)</span>
                <span>
                  ₹{cartSubtotal.toLocaleString("en-IN")}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Coupon ({appliedCoupon})</span>
                  <span>
                    -₹{discountAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>
                  {shippingCharge === 0
                    ? "FREE"
                    : `₹${shippingCharge}`}
                </span>
              </div>

              <div className="flex justify-between font-display font-bold text-xl text-slate-900 pt-3 border-t border-slate-200">
                <span>Order Total</span>

                <span>
                  ₹{finalTotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* ERROR */}
            {checkoutError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {checkoutError}
              </div>
            )}

            {/* PAYMENT BUTTON */}
            <button
              type="submit"
              disabled={submitting || finalTotal <= 0}
              className="w-full py-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-xl shadow-brand-600/25 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting
                ? "Processing Payment..."
                : `Pay ₹${finalTotal.toLocaleString("en-IN")} with Razorpay`}
            </button>

            <p className="text-center text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 inline mr-1 text-emerald-600" />
              Secure payment • Verified transaction • Safe checkout
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
