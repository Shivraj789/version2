"use client";

import React from "react";
import { CheckCircle2, QrCode, ShieldCheck, Smartphone } from "lucide-react";

interface PhonePeQRPaymentProps {
  payableAmount: number;
  utrNumber: string;
  onUtrChange: (val: string) => void;
}

export function PhonePeQRPayment({
  payableAmount,
  utrNumber,
  onUtrChange,
}: PhonePeQRPaymentProps) {
  return (
    <div className="rounded-3xl border-2 border-[#5f259f]/25 bg-gradient-to-br from-[#faf5ff] via-white to-[#f3e8ff]/50 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#5f259f] text-white flex items-center justify-center shadow-md">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-900">
              Scan &amp; Pay via PhonePe / UPI QR
            </h3>
            <p className="text-xs text-slate-500">
              Merchant: <strong className="text-slate-800">Shivraj Singh (Sinchi Global Enterprises)</strong>
            </p>
          </div>
        </div>
        <div className="px-3.5 py-1.5 rounded-full bg-[#5f259f] text-white font-display font-bold text-sm">
          Pay ₹{payableAmount.toLocaleString("en-IN")}
        </div>
      </div>

      <div className="grid sm:grid-cols-12 gap-5 items-center">
        {/* Exact User-Uploaded PhonePe QR Code */}
        <div className="sm:col-span-5 flex flex-col items-center">
          <div className="bg-white p-3 rounded-2xl shadow-lg border border-purple-100 max-w-[230px]">
            <img
              src="/images/phonepe-qr.png"
              alt="PhonePe Payment QR Code - Shivraj Singh"
              className="w-full h-auto rounded-xl"
            />
          </div>
          <p className="mt-2 text-[11px] font-semibold text-[#5f259f] flex items-center gap-1">
            <Smartphone className="w-3.5 h-3.5" />
            Works with PhonePe, GPay, Paytm &amp; BHIM
          </p>
        </div>

        {/* Payment Verification Steps */}
        <div className="sm:col-span-7 space-y-4">
          <ol className="space-y-2 text-xs text-slate-700">
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-[#5f259f] font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <span>
                Open <strong>PhonePe / GPay / Paytm</strong> and scan the QR code for{" "}
                <strong>Shivraj Singh</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-[#5f259f] font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <span>
                Enter exact payable amount{" "}
                <strong className="text-slate-900">₹{payableAmount.toLocaleString("en-IN")}</strong>{" "}
                and complete UPI PIN.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-[#5f259f] font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <span>
                Paste your 12-digit <strong>UTR / UPI Reference Number</strong> below to generate
                your trackable Order ID.
              </span>
            </li>
          </ol>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800">
              UPI Transaction / UTR Reference ID *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={utrNumber}
                onChange={(e) => onUtrChange(e.target.value)}
                placeholder="e.g. 634918274512"
                className="flex-1 h-11 px-3.5 rounded-xl border border-purple-200 bg-white text-sm font-mono focus:outline-none focus:border-[#5f259f] focus:ring-2 focus:ring-purple-100"
              />
              <button
                type="button"
                onClick={() =>
                  onUtrChange(`UTR${Math.floor(100000000000 + Math.random() * 899999999999)}`)
                }
                className="px-3 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#5f259f] text-xs font-bold whitespace-nowrap"
              >
                Sample UTR
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-emerald-700 font-medium">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Direct merchant settlement • Zero gateway surcharge</span>
            <CheckCircle2 className="w-3.5 h-3.5 ml-auto text-emerald-600" />
          </div>
        </div>
      </div>
    </div>
  );
}
