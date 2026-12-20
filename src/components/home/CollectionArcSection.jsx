"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import api from "@/utils/api";

const FALLBACK_PRODUCTS = [
  {
    id: 138,
    name: "Javeo Korean Glass Facial Kit",
    subtitle: "520 GM • Glass Skin Glow",
    imageUrl: "/facial-kit-korean-glass.webp",
  },
  {
    id: 137,
    name: "Javeo Gold Facial Kit",
    subtitle: "520 GM • Radiant Glow",
    imageUrl: "/facial-kit-gold.webp",
  },
  {
    id: 53,
    name: "Botox Hair Mask — Avocado & Argan",
    subtitle: "1000 ML • Intensive Repair",
    imageUrl: "/routine-banner.webp",
  },
  {
    id: 145,
    name: "Javeo Diamond Radiance Facial Kit",
    subtitle: "520 GM • Youthful Luminosity",
    imageUrl: "/facial-kit-diamond.webp",
  },
  {
    id: 128,
    name: "Javeo Honey Face Wash",
    subtitle: "Gentle Daily Cleanser",
    imageUrl: "/IMG_8283.webp",
  },
];

const CURATED_IDS = [138, 137, 53, 145, 128];

export default function CollectionArcSection() {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [activeIndex, setActiveIndex] = useState(2);
  const [likedIds, setLikedIds] = useState([]);
  const [toastMsg, setToastMsg] = useState("");
  const [isMobile, setIsMobile] = useState(false);

  const toastTimerRef = useRef(null);
  const touchStartXRef = useRef(null);

  // Fetch live Javeo flagship products (shares SWR cache with other home sections)
  useEffect(() => {
    let mounted = true;
    api
      .get("/products?storeId=javeo-store-uuid-3333-4444")
      .then((body) => {
        if (!mounted || !body?.success || !Array.isArray(body.data)) return;
        const active = body.data.filter(
          (p) => p && p.metadata?.isActive !== false && p.isActive !== 0 && p.imageUrl
        );
        if (active.length === 0) return;

        // Pick curated flagship items first, then fill up to 5 from remaining active products
        const curated = CURATED_IDS.map((cid) => active.find((p) => p.id === cid)).filter(Boolean);
        const usedIds = new Set(curated.map((p) => p.id));
        for (const p of active) {
          if (curated.length >= 5) break;
          if (!usedIds.has(p.id)) {
            curated.push(p);
            usedIds.add(p.id);
          }
        }

        if (curated.length >= 3) {
          setProducts(
            curated.slice(0, 5).map((p) => {
              const qty = p.quantity || p.metadata?.quantity;
              const unit = p.unit || p.metadata?.unit;
              const vol = qty && unit ? `${qty} ${unit}` : qty || p.variants?.[0]?.title || "";
              const subParts = [p.category, vol].filter(Boolean);
              return {
                id: p.id,
                name: p.name,
                subtitle: subParts.join(" • ") || p.description || "Signature Formula",
                imageUrl: p.imageUrl,
              };
            })
          );
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  // Track viewport size for responsive tight arc spacing
  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  // Sync wishlist state with localStorage
  useEffect(() => {
    const syncWishlist = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("wishlist") || "[]");
        if (Array.isArray(saved)) setLikedIds(saved);
      } catch {
        // ignore storage errors
      }
    };
    syncWishlist();
    window.addEventListener("wishlist-updated", syncWishlist);
    return () => window.removeEventListener("wishlist-updated", syncWishlist);
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 2200);
  };

  const toggleLike = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const current = JSON.parse(localStorage.getItem("wishlist") || "[]");
      const exists = current.includes(id);
      const updated = exists ? current.filter((item) => item !== id) : [...current, id];
      localStorage.setItem("wishlist", JSON.stringify(updated));
      setLikedIds(updated);
      window.dispatchEvent(new Event("wishlist-updated"));
      showToast(exists ? "Removed from wishlist" : "Saved to wishlist");
    } catch {
      // ignore storage errors
    }
  };

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + products.length) % products.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % products.length);

  // Account for transformOrigin (center 760px) rotational horizontal shift so cards stay tightly fanned
  const spreadX = isMobile ? 175 : 215;
  const dropY = isMobile ? 14 : 18;
  const angleStep = isMobile ? 5.5 : 6;

  return (
    <section
      id="considered-ritual"
      aria-label="Signature Collection"
      className="relative w-full min-h-screen flex flex-col justify-center py-10 md:py-12 overflow-hidden select-none bg-gradient-to-b from-[#FAF8F5] via-[#F6F1E9] to-[#FAF8F5] text-foreground border-t border-border-brand/40"
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartXRef.current;
        if (dx > 40) goPrev();
        else if (dx < -40) goNext();
        touchStartXRef.current = null;
      }}
    >
      {/* Subtle warm champagne radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(179, 143, 95, 0.14) 0%, rgba(250, 248, 245, 0) 64%)",
        }}
      />

      {/* Javeo Brand Logo Watermark in Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div className="relative w-[92%] max-w-5xl aspect-[5/1] opacity-[0.055]">
          <Image
            src="/logo.webp"
            alt=""
            fill
            loading="lazy"
            decoding="async"
            sizes="90vw"
            className="object-contain object-center"
          />
        </div>
      </div>

      {/* Header Block */}
      <div className="relative z-10 text-center px-6 max-w-2xl mx-auto">
       

        <h2 className="font-serif text-[36px] sm:text-[48px] md:text-[56px] leading-[1.05] font-normal tracking-[-0.02em] text-foreground">
          Five Formulas.<br />One Considered Ritual.
        </h2>

        {/* Pagination Indicators */}
        <div
          className="mt-7 flex items-center justify-center gap-0.5"
          aria-label="Product carousel pagination"
        >
          {products.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="p-2 flex items-center justify-center cursor-pointer"
              aria-label={`Go to ${p.name}`}
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex ? "w-6 bg-primary-brand" : "w-1.5 bg-[#d8c3a5] hover:bg-primary-brand/70"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Arc Carousel Stage */}
      <div className="relative z-10 mt-6 md:mt-8 h-[385px] sm:h-[415px] md:h-[440px] w-full flex justify-center">
        {products.map((p, idx) => {
          const offset = idx - activeIndex;
          const abs = Math.abs(offset);
          const isActive = offset === 0;
          const isLiked = likedIds.includes(p.id);

          const translateX = offset * spreadX;
          const translateY = abs === 0 ? 0 : abs === 1 ? dropY : dropY * 2.45;
          const rotate = offset * angleStep;
          const scale = abs === 0 ? 1.03 : abs === 1 ? 0.96 : 0.9;

          return (
            <article
              key={p.id}
              onClick={() => {
                if (!isActive) setActiveIndex(idx);
              }}
              style={{
                transform: `translateX(calc(-50% + ${translateX}px)) translateY(${translateY}px) rotate(${rotate}deg) scale(${scale})`,
                zIndex: 30 - abs * 10,
                opacity: abs === 0 ? 1 : abs === 1 ? 0.96 : 0.78,
                transformOrigin: "center 760px",
                transition:
                  "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.55s ease, box-shadow 0.55s ease",
              }}
              className={`absolute left-1/2 top-0 w-[245px] h-[345px] md:w-[285px] md:h-[385px] cursor-pointer rounded-[20px] bg-white p-2.5 border border-border-brand/50 flex flex-col justify-between will-change-transform ${
                isActive
                  ? "shadow-[0_22px_48px_rgba(26,26,26,0.14)]"
                  : "shadow-[0_12px_28px_rgba(26,26,26,0.08)]"
              }`}
            >
              {/* Top Product Stage */}
              <div className="relative flex-1 flex items-center justify-center rounded-[14px] overflow-hidden bg-gradient-to-b from-[#F3ECE0]/35 to-[#FAF8F5]">
                {/* Wishlist Heart Button */}
                <button
                  type="button"
                  onClick={(e) => toggleLike(e, p.id)}
                  className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-xs border border-border-brand/30 flex items-center justify-center text-foreground transition-transform hover:scale-105 cursor-pointer"
                  aria-label={`Save ${p.name} to wishlist`}
                >
                  <svg
                    className={`w-4 h-4 transition-all duration-200 ${
                      isLiked ? "fill-red-500 stroke-red-500 scale-110" : "fill-none stroke-neutral-500"
                    }`}
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 20.5s-7-4.35-9.2-8.4C1.2 9 3.1 5.5 6.8 5.5c2 0 3.6 1 5.2 2.8 1.6-1.8 3.2-2.8 5.2-2.8 3.7 0 5.6 3.5 4 6.6-2.2 4.05-9.2 8.4-9.2 8.4z"
                    />
                  </svg>
                </button>

                <Link
                  href={`/products?id=${p.id}`}
                  prefetch={false}
                  onClick={(e) => {
                    if (!isActive) e.preventDefault();
                  }}
                  className="relative w-full h-full block"
                  aria-label={p.name}
                >
                  <Image
                    src={p.imageUrl}
                    alt={p.name}
                    fill
                    loading="lazy"
                    decoding="async"
                    sizes="(max-width: 768px) 245px, 285px"
                    className="object-contain object-center p-4 drop-shadow-[0_12px_16px_rgba(26,26,26,0.08)]"
                  />
                </Link>
              </div>

              {/* Footer Info Bar */}
              <div
                className={`mt-2 rounded-[14px] px-3.5 py-3 flex items-center justify-between gap-2 transition-colors duration-300 ${
                  isActive ? "bg-[#1a1a1a] text-white" : "bg-transparent text-foreground"
                }`}
              >
                <div className="min-w-0">
                  <h3 className="text-[13.5px] font-semibold truncate leading-snug font-sans">{p.name}</h3>
                  <p
                    className={`text-[11.5px] mt-0.5 truncate capitalize font-sans ${
                      isActive ? "text-neutral-300" : "text-muted-brand"
                    }`}
                  >
                    {p.subtitle}
                  </p>
                  {/* Pricing hidden until brand reveal */}
                </div>

                <Link
                  href={`/products?id=${p.id}`}
                  prefetch={false}
                  onClick={(e) => {
                    if (!isActive) {
                      e.preventDefault();
                      setActiveIndex(idx);
                    }
                  }}
                  className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                    isActive
                      ? "bg-white/15 hover:bg-primary-brand text-white"
                      : "bg-[#f5f0eb] hover:bg-primary-brand hover:text-white text-foreground"
                  }`}
                  aria-label={`View ${p.name}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Prev / Next Controls */}
      <div className="relative z-20 flex justify-center gap-3 mt-1">
        <button
          type="button"
          onClick={goPrev}
          className="w-10 h-10 rounded-full border border-border-brand bg-white text-foreground flex items-center justify-center hover:bg-[#1a1a1a] hover:text-white transition shadow-xs cursor-pointer"
          aria-label="Previous product"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={goNext}
          className="w-10 h-10 rounded-full border border-border-brand bg-white text-foreground flex items-center justify-center hover:bg-[#1a1a1a] hover:text-white transition shadow-xs cursor-pointer"
          aria-label="Next product"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Minimal Toast Notification */}
      <div
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1a1a1a] text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 transition-all duration-300 pointer-events-none ${
          toastMsg ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-primary-brand" />
        <span>{toastMsg}</span>
      </div>
    </section>
  );
}
