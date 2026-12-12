import { Truck, RotateCcw, QrCode, Headphones } from "lucide-react";

const FEATURES = [
  {
    icon: Truck,
    title: "Free Pan-India Shipping",
    subtitle: "On orders above ₹999 • Shiprocket Express",
    color: "text-brand-600 bg-brand-50",
  },
  {
    icon: RotateCcw,
    title: "7–10 Day Easy Returns",
    subtitle: "Hassle-free replacement & refund tracking",
    color: "text-emerald-600 bg-emerald-50",
  },
  {
    icon: QrCode,
    title: "Razorpay Secure Pay",
    subtitle: "UPI, GPay, PhonePe, Cards & NetBanking",
    color: "text-saffron-600 bg-saffron-50",
  },
  {
    icon: Headphones,
    title: "WhatsApp & Order Support",
    subtitle: "+91 8178113522 • Live Order ID lookup",
    color: "text-sky-600 bg-sky-50",
  },
];

export function TrustFeaturesStrip() {
  return (
    <section className="py-14 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="flex items-center gap-4 p-5 rounded-2xl border border-slate-100 bg-slate-50/40"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${f.color}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-slate-900">{f.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{f.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
