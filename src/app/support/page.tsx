import Link from "next/link";
import { HelpCircle, MessageCircle, PackageSearch } from "lucide-react";

const FAQS = [
  {
    q: "How do I pay via Razorpay and track my Order ID?",
    a: "During Checkout, click 'Pay with Razorpay' to pay securely via UPI (PhonePe, GPay, Paytm), Debit/Credit Cards, or NetBanking. You will immediately receive a permanent Order ID (like SGE-2026-1006) which works on the Track Order page and for GST Invoice downloads.",
  },
  {
    q: "How long does Pan-India shipping take?",
    a: "Orders placed before 2:00 PM IST are dispatched the same business day via Shiprocket (Delhivery, BlueDart, or Xpressbees). Metro deliveries arrive in 2–3 days and rest of India in 4–6 days. Shipping is FREE on orders over ₹999.",
  },
  {
    q: "Are Sinchi.shop products the same as on Myntra, Amazon, Flipkart & Meesho?",
    a: "Yes! Sinchi Global Enterprises sells the exact same quality-checked products across major marketplaces, and ordering directly on sinchi.shop unlocks exclusive coupon codes like SINCHI10 and WELCOME150.",
  },
  {
    q: "How do I request a return, replacement, or GST invoice?",
    a: "Visit the Track Order page, enter your Order ID, and click 'GST Invoice' to print/download your tax invoice or 'Return / Replace' to schedule a pickup.",
  },
];

export default function SupportPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="text-center space-y-3">
        <HelpCircle className="w-10 h-10 text-brand-600 mx-auto" />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Customer Support &amp; FAQ
        </h1>
        <p className="text-sm text-slate-500">
          Need instant help? Call or WhatsApp us at <strong>+91 8178113522</strong>.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/track-order"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold"
          >
            <PackageSearch className="w-4 h-4" />
            Track Order ID
          </Link>
          <a
            href="https://wa.me/918178113522"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Support
          </a>
        </div>
      </div>

      <div className="space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-2">
            <h2 className="font-display font-bold text-base text-slate-900">{item.q}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
