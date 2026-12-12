import { MessageCircle } from "lucide-react";

export function WhatsAppFloat() {
  return (
    <a
      href="https://wa.me/918178113522?text=Hi%20Sinchi%20Global%20Enterprises%2C%20I%20need%20help%20with%20an%20order%20on%20sinchi.shop"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Assistance"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm shadow-xl shadow-emerald-500/30 transition-all hover:scale-105 no-print"
    >
      <MessageCircle className="w-5 h-5 fill-white/20" />
      <span className="hidden sm:inline">WhatsApp Help</span>
    </a>
  );
}
