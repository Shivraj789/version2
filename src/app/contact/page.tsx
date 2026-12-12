"use client";

import React, { useState } from "react";
import { Instagram, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function ContactPage() {
  const { showToast } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Message received! Our team will reach out on WhatsApp/Email shortly.");
    setName("");
    setPhone("");
    setMessage("");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Get in Touch
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Contact Sinchi Global Enterprises
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Questions about an Order ID, bulk wholesale purchase, or Razorpay payment verification?
          Reach us directly below.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 space-y-4 text-sm">
            <a href="tel:+918178113522" className="flex items-center gap-3 text-slate-800 hover:text-brand-600">
              <Phone className="w-5 h-5 text-brand-600" />
              <div>
                <p className="font-bold">+91 8178113522</p>
                <p className="text-xs text-slate-500">Mon–Sat, 9:30 AM – 7:30 PM IST</p>
              </div>
            </a>
            <a href="mailto:sinchiglobal@sinchi.shop" className="flex items-center gap-3 text-slate-800 hover:text-brand-600">
              <Mail className="w-5 h-5 text-saffron-500" />
              <div>
                <p className="font-bold">sinchiglobal@sinchi.shop</p>
                <p className="text-xs text-slate-500">Orders, GST &amp; Supplier Desk</p>
              </div>
            </a>
            <div className="flex items-center gap-3 text-slate-800">
              <MapPin className="w-5 h-5 text-emerald-600" />
              <div>
                <p className="font-bold">Delhi NCR Fulfillment Center</p>
                <p className="text-xs text-slate-500">Pan-India Courier Dispatch</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href="https://wa.me/918178113522"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp (+91 8178113522)
            </a>
            <a
              href="https://www.instagram.com/sinchi.global.enterprises?evlk=MTNmZWduc2Z0bzZhdQ%3D%3D&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 text-white font-semibold text-sm"
            >
              <Instagram className="w-4 h-4" />
              Instagram @sinchi.global.enterprises
            </a>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-3xl border border-slate-100 bg-white p-6 sm:p-8 shadow-sm space-y-4"
        >
          <h2 className="font-display font-bold text-xl text-slate-900">
            Send Us a Message
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name *"
              className="h-11 px-4 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone / Order ID *"
              className="h-11 px-4 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help you today?"
            className="w-full p-4 rounded-xl border border-slate-200 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm"
          >
            <Send className="w-4 h-4" />
            Send Inquiry
          </button>
        </form>
      </div>
    </div>
  );
}
