"use client";

import React, { useEffect, useRef, useState } from "react";
import { ExternalLink, Instagram, Sparkles, Waves } from "lucide-react";

interface MarketplaceNode {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  glowRgb: string;
  accentHex: string;
  href: string;
  logoText: string;
  logoStyle: string;
}

const MARKETPLACES: MarketplaceNode[] = [
  {
    id: "sinchi",
    name: "Sinchi.shop",
    subtitle: "Direct Brand Store",
    badge: "Best Direct Price",
    glowRgb: "88, 40, 245",
    accentHex: "#5828f5",
    href: "/shop",
    logoText: "S",
    logoStyle: "from-brand-600 to-saffron-500 text-white",
  },
  {
    id: "myntra",
    name: "Myntra",
    subtitle: "Verified Seller",
    badge: "Bags & Lifestyle",
    glowRgb: "255, 63, 108",
    accentHex: "#ff3f6c",
    href: "https://www.myntra.com/",
    logoText: "M",
    logoStyle: "from-pink-500 via-rose-500 to-orange-500 text-white",
  },
  {
    id: "amazon",
    name: "Amazon.in",
    subtitle: "Marketplace Store",
    badge: "Prime Eligible",
    glowRgb: "255, 153, 0",
    accentHex: "#ff9900",
    href: "https://www.amazon.in/",
    logoText: "a",
    logoStyle: "from-amber-400 to-orange-500 text-slate-950",
  },
  {
    id: "flipkart",
    name: "Flipkart",
    subtitle: "Assured Partner",
    badge: "Pan-India Hub",
    glowRgb: "40, 116, 240",
    accentHex: "#2874f0",
    href: "https://www.flipkart.com/",
    logoText: "f",
    logoStyle: "from-blue-600 to-sky-400 text-yellow-300",
  },
  {
    id: "meesho",
    name: "Meesho",
    subtitle: "Trending Catalog",
    badge: "Value Essentials",
    glowRgb: "159, 32, 137",
    accentHex: "#9f2089",
    href: "https://www.meesho.com/",
    logoText: "m",
    logoStyle: "from-fuchsia-700 to-pink-500 text-white",
  },
  {
    id: "instagram",
    name: "Instagram",
    subtitle: "@sinchi.global.enterprises",
    badge: "Reels & Drops",
    glowRgb: "225, 48, 108",
    accentHex: "#e1306c",
    href: "https://www.instagram.com/sinchi.global.enterprises?evlk=MTNmZWduc2Z0bzZhdQ%3D%3D&utm_source=qr",
    logoText: "IG",
    logoStyle: "from-purple-600 via-pink-500 to-amber-400 text-white",
  },
];

export function MarketplaceWaveSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [pointer, setPointer] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [waveTick, setWaveTick] = useState(0);

  // Continuous gentle sea-wave oscillation tick
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setWaveTick((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPointer({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <section className="py-20 bg-gradient-to-b from-[#0f0d1f] via-[#15122b] to-[#0e0d1b] text-white relative overflow-hidden">
      {/* Ambient ocean-aurora backdrop glows */}
      <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-brand-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-pink-600/15 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-brand-200">
            <Waves className="w-3.5 h-3.5 text-sky-400" />
            Interactive Sea-Wave Marketplace Presence
          </span>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Trusted Across India&apos;s Top E-Commerce Apps
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300">
            Move your cursor across the floating logos to trigger the sea-wave glow ripple. Shop on
            Myntra, Amazon, Flipkart &amp; Meesho — or order directly on{" "}
            <strong className="text-white">Sinchi.shop</strong> for exclusive coupon savings.
          </p>
        </div>

        {/* Cursor-Reactive Sea-Wave Floating & Glowing Logos */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setPointer((p) => ({ ...p, active: false }))}
          className="mt-14 relative rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6 sm:p-10"
        >
          {/* Cursor spotlight follower */}
          {pointer.active && (
            <div
              className="pointer-events-none absolute w-72 h-72 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-300"
              style={{
                left: pointer.x,
                top: pointer.y,
                background:
                  "radial-gradient(circle, rgba(111,71,255,0.28) 0%, rgba(56,189,248,0.08) 45%, transparent 72%)",
              }}
            />
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 relative z-10">
            {MARKETPLACES.map((mp, idx) => {
              // Continuous sinusoidal sea wave
              const baseWaveY = Math.sin(waveTick * 2.1 + idx * 0.95) * 8;
              const baseWaveRot = Math.cos(waveTick * 1.6 + idx * 0.8) * 1.6;

              // Proximity ripple boost when cursor ("arrow") moves near each logo
              let cursorBoost = 0;
              let tiltX = 0;
              let tiltY = 0;

              const el = cardRefs.current[idx];
              const containerRect = containerRef.current?.getBoundingClientRect();
              if (pointer.active && el && containerRect) {
                const elRect = el.getBoundingClientRect();
                const cx = elRect.left - containerRect.left + elRect.width / 2;
                const cy = elRect.top - containerRect.top + elRect.height / 2;
                const dx = pointer.x - cx;
                const dy = pointer.y - cy;
                const dist = Math.sqrt(dx * dx + dy * dy);
                // Smooth Gaussian wave falloff across neighboring logos
                cursorBoost = Math.exp(-(dist * dist) / (2 * 190 * 190));
                tiltY = (dx / 180) * 10 * cursorBoost;
                tiltX = -(dy / 180) * 10 * cursorBoost;
              }

              const translateY = baseWaveY - cursorBoost * 22;
              const scale = 1 + cursorBoost * 0.1;
              const glowOpacity = 0.18 + cursorBoost * 0.72;

              return (
                <a
                  key={mp.id}
                  ref={(node) => {
                    cardRefs.current[idx] = node;
                  }}
                  href={mp.href}
                  target={mp.href.startsWith("http") ? "_blank" : undefined}
                  rel={mp.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="group relative flex flex-col items-center text-center p-5 rounded-2xl bg-slate-900/75 border transition-colors duration-200 will-change-transform"
                  style={{
                    transform: `perspective(900px) translateY(${translateY.toFixed(2)}px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${(tiltY + baseWaveRot).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                    borderColor: `rgba(${mp.glowRgb}, ${(0.22 + cursorBoost * 0.68).toFixed(2)})`,
                    boxShadow: `0 ${10 + cursorBoost * 18}px ${26 + cursorBoost * 34}px -6px rgba(${mp.glowRgb}, ${glowOpacity.toFixed(2)}), inset 0 0 ${14 + cursorBoost * 18}px rgba(${mp.glowRgb}, ${(cursorBoost * 0.25).toFixed(2)})`,
                  }}
                >
                  {/* Floating glowing orb logo */}
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${mp.logoStyle} flex items-center justify-center font-display font-black text-2xl shadow-lg mb-3.5 transition-transform duration-300`}
                    style={{
                      boxShadow: `0 0 ${16 + cursorBoost * 28}px rgba(${mp.glowRgb}, ${(0.4 + cursorBoost * 0.5).toFixed(2)})`,
                    }}
                  >
                    {mp.id === "instagram" ? (
                      <Instagram className="w-7 h-7" />
                    ) : (
                      mp.logoText
                    )}
                  </div>

                  <h3 className="font-display font-bold text-base text-white flex items-center gap-1">
                    {mp.name}
                    <ExternalLink className="w-3 h-3 opacity-50 group-hover:opacity-100" />
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-full">
                    {mp.subtitle}
                  </p>
                  <span
                    className="mt-3 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border"
                    style={{
                      color: "#fff",
                      backgroundColor: `rgba(${mp.glowRgb}, 0.22)`,
                      borderColor: `rgba(${mp.glowRgb}, 0.45)`,
                    }}
                  >
                    {mp.badge}
                  </span>
                </a>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-saffron-400" />
              All marketplace SKUs sync live with Sinchi Global Admin ERP
            </span>
            <a
              href="https://www.instagram.com/sinchi.global.enterprises?evlk=MTNmZWduc2Z0bzZhdQ%3D%3D&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-pink-300 hover:text-pink-200 underline underline-offset-2 font-semibold"
            >
              Follow @sinchi.global.enterprises on Instagram →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
