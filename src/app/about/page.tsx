import Link from "next/link";
import { Award, CheckCircle2, Globe2, PackageCheck, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-12">
      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          About Sinchi Global Enterprises
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 leading-tight">
          Direct Quality Sourcing Across India&apos;s Everyday Categories
        </h1>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
          Sinchi Global Enterprises (<strong className="text-slate-900">sinchi.shop</strong>) is a
          multi-category e-commerce and retail company sourcing directly from trusted Indian
          manufacturers, artisans, and wholesalers. Alongside our verified presence on{" "}
          <strong>Amazon, Flipkart, Meesho, and Myntra</strong>, sinchi.shop gives customers direct
          factory-to-home pricing, GST invoices, PhonePe QR checkout, and live Order ID tracking.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { icon: Globe2, title: "6 Core Categories", desc: "Idols, Backpacks, Baby Care, Kitchen, Lifestyle & General Merch" },
          { icon: PackageCheck, title: "Multi-Point QC", desc: "Every SKU inspected before dispatch from our fulfillment hub" },
          { icon: Award, title: "4 Marketplace Channels", desc: "Trusted seller across Amazon, Flipkart, Myntra & Meesho" },
          { icon: ShieldCheck, title: "100% GST Compliant", desc: "Instant tax invoices & transparent HSN billing on all orders" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5 space-y-2">
              <Icon className="w-6 h-6 text-brand-600" />
              <h2 className="font-display font-bold text-base text-slate-900">{card.title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl bg-slate-900 text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold">Wholesale, Bulk &amp; Marketplace Inquiries</h2>
          <p className="text-sm text-slate-300">
            Connect directly with our team at +91 8178113522 or explore our live catalog.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/shop" className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 font-semibold text-sm">
            Shop Catalog
          </Link>
          <Link href="/contact" className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-sm">
            Contact Us
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {[
          "Direct partnerships with Moradabad brass artisans & Panipat textile mills",
          "Waterproof 900D travel backpacks engineered for Indian weather",
          "Pediatric-friendly organic cotton baby care essentials",
          "Real-time Order ID tracking, Shiprocket dispatch & WhatsApp support",
        ].map((pt) => (
          <div key={pt} className="flex items-start gap-3 p-4 rounded-2xl border border-slate-100">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span className="text-sm font-medium text-slate-700">{pt}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
