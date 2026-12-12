import Link from "next/link";
import { Truck, Sparkles } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="bg-gradient-to-r from-[#ede9fe] via-[#f5f3ff] to-[#fff7ed] border-b border-brand-100/70 text-slate-800 text-xs sm:text-[13px] py-2 px-4 no-print">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center font-medium">
        <span className="inline-flex items-center gap-1.5 text-brand-700 font-semibold">
          <Truck className="w-3.5 h-3.5" />
          Free Pan-India Shipping on Orders Over ₹999
        </span>
        <span className="hidden sm:inline text-slate-300">|</span>
        <span className="inline-flex items-center gap-1 text-slate-700">
          <Sparkles className="w-3.5 h-3.5 text-saffron-500" />
          Use <strong className="text-brand-700">SINCHI10</strong> for 10% OFF • Instant Razorpay Checkout
        </span>
        <Link
          href="/track-order"
          className="underline decoration-brand-400 underline-offset-2 text-brand-700 hover:text-brand-900 font-semibold"
        >
          Track Order ID →
        </Link>
      </div>
    </div>
  );
}
