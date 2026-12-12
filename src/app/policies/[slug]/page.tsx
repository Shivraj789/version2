import { notFound } from "next/navigation";
import Link from "next/link";

const POLICIES: Record<
  string,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  "returns-and-refund": {
    title: "Returns, Replacement & Refund Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. 7–10 Day Easy Return & Replacement Window",
        body: "Most Sinchi Global Enterprises products qualify for a 7 to 10-day replacement or refund from the date of delivery if the item arrives damaged, defective, or different from what was ordered.",
      },
      {
        heading: "2. How to Initiate a Return",
        body: "Go to Track Order, enter your permanent Order ID (e.g. SGE-2026-1001), and click Return / Replace. Our courier partner schedules doorstep pickup within 24–48 hours.",
      },
      {
        heading: "3. Refund Timelines",
        body: "For prepaid orders (Razorpay UPI, Cards, NetBanking), refunds are credited back to your original UPI/bank account within 3–5 business days after quality check at our Delhi NCR hub.",
      },
    ],
  },
  shipping: {
    title: "Shipping & Delivery Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Dispatch & Courier Partners",
        body: "We partner with Shiprocket, Delhivery, BlueDart, and Xpressbees to cover 26,000+ Indian PIN codes. Every order receives a live AWB tracking number.",
      },
      {
        heading: "2. Shipping Charges",
        body: "Orders of ₹999 and above qualify for FREE Pan-India shipping. Orders below ₹999 carry a flat ₹59 standard shipping fee.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Data Collected",
        body: "Sinchi Global Enterprises (sinchi.shop) collects only necessary customer name, phone, email, delivery address, and payment UTR/transaction reference required to process orders and generate GST invoices.",
      },
      {
        heading: "2. Data Security",
        body: "We never sell customer data to third parties. All checkout transactions and administrative actions are logged securely.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Storefront & Pricing",
        body: "All prices listed on sinchi.shop are in Indian Rupees (INR) and inclusive of applicable GST. Discounts and coupons apply subject to minimum cart thresholds.",
      },
      {
        heading: "2. Governing Contact",
        body: "Sinchi Global Enterprises • +91 8178113522 • sinchiglobal@sinchi.shop.",
      },
    ],
  },
};

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Sinchi.shop Policy • Updated {policy.updated}
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900">
          {policy.title}
        </h1>
      </div>

      <div className="space-y-6">
        {policy.sections.map((s) => (
          <div key={s.heading} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-2">
            <h2 className="font-display font-bold text-lg text-slate-900">{s.heading}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="pt-4">
        <Link href="/support" className="text-sm font-semibold text-brand-600 hover:underline">
          ← Back to Customer Support &amp; FAQ
        </Link>
      </div>
    </div>
  );
}
