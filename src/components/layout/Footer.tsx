import Link from "next/link";
import { Phone, Mail, Instagram, MapPin } from "lucide-react";
import { SinchiLogo } from "./Navbar";

export function Footer() {
  return (
    <footer className="bg-[#0e0d1b] text-slate-300 pt-16 pb-8 border-t border-slate-800/80 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Summary */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <SinchiLogo size={40} />
              <div>
                <h3 className="font-display font-bold text-xl text-white">
                  Sinchi Global Enterprises
                </h3>
                <p className="text-xs text-brand-300 font-medium">
                  sinchi.shop • Direct-to-Consumer & Multi-Marketplace Brand
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Sourcing quality-checked religious idols, waterproof travel backpacks, organic baby
              care pillows, home & kitchen essentials, and lifestyle accessories directly from
              trusted Indian manufacturers to your doorstep.
            </p>
            <div className="space-y-2 text-sm">
              <a
                href="tel:+918178113522"
                className="flex items-center gap-2 text-slate-200 hover:text-brand-300 transition-colors"
              >
                <Phone className="w-4 h-4 text-saffron-400" />
                +91 8178113522 (Customer Care & WhatsApp)
              </a>
              <a
                href="mailto:support@sinchi.shop"
                className="flex items-center gap-2 text-slate-200 hover:text-brand-300 transition-colors"
              >
                <Mail className="w-4 h-4 text-brand-400" />
                sinchiglobal@sinchi.shop
              </a>
              <div className="flex items-center gap-2 text-slate-400">
                <MapPin className="w-4 h-4 text-emerald-400" />
                Delhi NCR Fulfillment & Pan-India Dispatch
              </div>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="https://www.instagram.com/sinchi.global.enterprises?evlk=MTNmZWduc2Z0bzZhdQ%3D%3D&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 text-white text-xs font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-pink-600/20"
              >
                <Instagram className="w-4 h-4" />
                @sinchi.global.enterprises
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/shop?category=religious-idols" className="hover:text-white transition-colors">
                  Religious Idols & Statues
                </Link>
              </li>
              <li>
                <Link href="/shop?category=backpacks-luggage" className="hover:text-white transition-colors">
                  Backpacks & Travel Bags
                </Link>
              </li>
              <li>
                <Link href="/shop?category=baby-care" className="hover:text-white transition-colors">
                  Baby Pillows & Baby Care
                </Link>
              </li>
              <li>
                <Link href="/shop?category=home-kitchen" className="hover:text-white transition-colors">
                  Home & Kitchen
                </Link>
              </li>
              <li>
                <Link href="/shop?category=lifestyle-accessories" className="hover:text-white transition-colors">
                  Lifestyle Accessories
                </Link>
              </li>
              <li>
                <Link href="/shop?category=general-merchandise" className="hover:text-white transition-colors">
                  General Merchandise
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Panel */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Customer Panel</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  Shop All Products
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-white transition-colors">
                  Track Order by ID / AWB
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white transition-colors">
                  My Orders & GST Invoices
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-white transition-colors">
                  Razorpay Checkout
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  My Account & OTP Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Support */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Company & Policies</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/support" className="hover:text-white transition-colors">
                  Customer Support & FAQ
                </Link>
              </li>
              <li>
                <Link href="/policies/returns-and-refund" className="hover:text-white transition-colors">
                  Returns & Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/shipping" className="hover:text-white transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/terms" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} Sinchi Global Enterprises (sinchi.shop). All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-slate-800/80 text-slate-300">Razorpay UPI / Cards</span>
            <span className="px-2.5 py-1 rounded bg-slate-800/80 text-slate-300">GST Compliant</span>
            <span className="px-2.5 py-1 rounded bg-slate-800/80 text-slate-300">Shiprocket Ready</span>
            <span className="px-2.5 py-1 rounded bg-slate-800/80 text-slate-300">Amazon • Flipkart • Myntra • Meesho</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
