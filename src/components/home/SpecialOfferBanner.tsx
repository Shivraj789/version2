"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";

export function SpecialOfferBanner() {
  const [secondsLeft, setSecondsLeft] = useState(14 * 24 * 3600 + 10 * 3600 + 42 * 60 + 19);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;

  return (
    <section className="py-6 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto offer-banner-bg rounded-3xl border border-brand-100 p-8 sm:p-12 overflow-hidden relative">
        <div className="grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-brand-700 text-xs font-bold shadow-sm">
              <Flame className="w-3.5 h-3.5 text-saffron-500" />
              Festive &amp; Direct-Buy Special Offer
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              Upgrade Your Home, Travel &amp; Spiritual Spaces
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-lg">
              Apply code <strong className="text-brand-700 bg-white px-2 py-0.5 rounded">FESTIVE20</strong> at
              checkout for up to 20% instant discount + zero marketplace commission.
            </p>

            {/* Countdown Timer matching Reference Image 2 */}
            <div className="flex flex-wrap items-center gap-3">
              {[
                { val: days, label: "Days" },
                { val: hours, label: "Hours" },
                { val: mins, label: "Mins" },
                { val: secs, label: "Secs" },
              ].map((t) => (
                <div
                  key={t.label}
                  className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-brand-100 flex flex-col items-center justify-center"
                >
                  <span className="font-display font-bold text-xl text-slate-900">
                    {String(t.val).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400 uppercase">
                    {t.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-lg shadow-brand-600/25 transition-all"
              >
                Grab Flash Deals <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 flex justify-center">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-white/80 p-4 shadow-2xl border border-white flex items-center justify-center">
              <img
                src="/images/products/backpack-nomad.jpg"
                alt="Featured Offer"
                className="w-full h-full object-cover rounded-full animate-floatSlow"
              />
              <div className="absolute -bottom-2 right-2 px-4 py-2 rounded-2xl bg-slate-900 text-white text-xs font-bold shadow-lg">
                Up to 50% OFF MRP
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
