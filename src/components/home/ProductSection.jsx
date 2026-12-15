"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import ProductCard from "../ui/ProductCard";
import api from "@/utils/api";
import { COLLECTIONS, getProductCollection } from "@/utils/collections";

export default function ProductSection() {
  const sliderRef = useRef(null);
  const [productsList, setProductsList] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    api.get("/products?storeId=javeo-store-uuid-3333-4444")
      .then((body) => {
        if (body.success && Array.isArray(body.data) && body.data.length > 0) {
          const activeProducts = body.data.filter((p) => p.metadata?.isActive !== false);
          setProductsList(activeProducts);
        }
      })
      .catch((err) => console.error("Failed to load products from API:", err));
  }, []);

  // Listen for hash changes & custom category selection events from CategorySection
  useEffect(() => {
    const syncFromHash = (hashVal) => {
      const raw = (hashVal || (typeof window !== "undefined" ? window.location.hash : "") || "")
        .replace("#", "")
        .toLowerCase()
        .trim();

      if (["body-care", "face-care", "hair-care", "essentials", "best-sellers"].includes(raw)) {
        setActiveTab(raw === "best-sellers" ? "all" : raw);
      }
    };

    syncFromHash();

    const handleCustom = (e) => {
      if (e?.detail) {
        syncFromHash(e.detail);
      }
    };

    const handleHashChange = () => syncFromHash();

    window.addEventListener("select-category", handleCustom);
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("select-category", handleCustom);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  // Reset horizontal slider scroll position when category tab changes
  useEffect(() => {
    if (sliderRef.current) {
      sliderRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, [activeTab]);

  const currentMeta = useMemo(() => {
    return COLLECTIONS.find((c) => c.key === activeTab) || COLLECTIONS[0];
  }, [activeTab]);

  // Filter products for the active tab
  const displayedProducts = useMemo(() => {
    if (activeTab === "all") {
      // Best sellers: show active products (excluding bleach & cleansing milk which have dedicated collections)
      return productsList.filter((p) => {
        const name = (p.name || "").toLowerCase();
        const cat = (p.categoryName || p.category || "").toLowerCase();
        const isBleach = name.includes("bleach") || cat === "bleach";
        const isCleansingMilk = name.includes("cleansing milk") || cat === "cleansing milk";
        return !isBleach && !isCleansingMilk;
      });
    }

    return productsList.filter((p) => getProductCollection(p) === activeTab);
  }, [productsList, activeTab]);

  const scrollLeft = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: -380, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    setVisibleCount((prev) => Math.min(prev + 6, displayedProducts.length));
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: 380, behavior: "smooth" });
    }
  };

  const handleSliderScroll = () => {
    const el = sliderRef.current;
    if (!el || visibleCount >= displayedProducts.length) return;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 300) {
      setVisibleCount((prev) => Math.min(prev + 6, displayedProducts.length));
    }
  };

  const handleTabChange = (key) => {
    setActiveTab(key);
    setVisibleCount(6);
    if (typeof window !== "undefined") {
      const hash = key === "all" ? "#best-sellers" : `#${key}`;
      window.history.pushState(null, "", hash);
    }
  };

  return (
    <section id="category-showcase" className="bg-white py-10 sm:py-16 border-t border-border-brand/40 overflow-hidden relative">
      {/* Anchor targets so links like #body-care, #face-care, #hair-care, #essentials scroll here */}
      <div id="body-care" className="absolute -top-24 left-0 w-0 h-0 pointer-events-none" />
      <div id="face-care" className="absolute -top-24 left-0 w-0 h-0 pointer-events-none" />
      <div id="hair-care" className="absolute -top-24 left-0 w-0 h-0 pointer-events-none" />
      <div id="essentials" className="absolute -top-24 left-0 w-0 h-0 pointer-events-none" />
      <div id="best-sellers" className="absolute -top-24 left-0 w-0 h-0 pointer-events-none" />

      <div className="w-full px-4 sm:px-8 md:px-12">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-8 gap-4" data-aos="fade-up">
          <div className="max-w-xl">
            <span className="text-[11px] font-bold tracking-widest uppercase text-primary-brand font-sans">
              Curated Collections
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-wide text-foreground mt-2">
              {currentMeta.title}
            </h2>
            <p className="text-xs sm:text-sm text-muted-brand font-sans mt-2">
              {currentMeta.subtitle}
            </p>
            <div className="h-[1.5px] w-12 bg-primary-brand mt-4" />
          </div>

          {/* Direct Link to Shop Page with category pre-filtered */}
          <Link
            href={currentMeta.shopUrl}
            prefetch={false}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-brand hover:text-foreground transition-colors group shrink-0"
          >
            <span>Explore All {currentMeta.label} in Shop</span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar" data-aos="fade-up">
          {COLLECTIONS.map((col) => {
            const isActive = activeTab === col.key;
            return (
              <button
                key={col.key}
                type="button"
                onClick={() => handleTabChange(col.key)}
                className={`px-4 sm:px-5 py-2 rounded-full text-xs font-semibold tracking-wider transition-all duration-300 whitespace-nowrap cursor-pointer select-none ${
                  isActive
                    ? "bg-[#1a1a1a] text-white shadow-xs scale-102"
                    : "bg-neutral-100 text-zinc-600 hover:bg-neutral-200/80 hover:text-foreground"
                }`}
              >
                {col.label}
              </button>
            );
          })}
        </div>

        {/* Product Slider Container */}
        <div className="relative group/slider">

          {/* Left Navigation Arrow */}
          <button
            onClick={scrollLeft}
            className="absolute -left-2 md:-left-6 top-[40%] -translate-y-1/2 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-border-brand bg-white text-foreground hover:bg-[#1a1a1a] hover:text-white transition-all duration-300 shadow-md hover:scale-105 active:scale-95 cursor-pointer"
            aria-label="Previous products"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>

          {/* Right Navigation Arrow */}
          <button
            onClick={scrollRight}
            className="absolute -right-2 md:-right-6 top-[40%] -translate-y-1/2 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-border-brand bg-white text-foreground hover:bg-[#1a1a1a] hover:text-white transition-all duration-300 shadow-md hover:scale-105 active:scale-95 cursor-pointer"
            aria-label="Next products"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>

          {/* Product Slider Track */}
          <div
            ref={sliderRef}
            onScroll={handleSliderScroll}
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth pb-4 px-0.5"
          >
            {displayedProducts.length > 0 ? (
              displayedProducts.slice(0, visibleCount).map((product, idx) => (
                <div
                  key={product.id}
                  className="w-full sm:w-[calc((100%-24px)/2)] md:w-[calc((100%-48px)/3)] lg:w-[calc((100%-72px)/4)] xl:w-[calc((100%-96px)/5)] flex-shrink-0 snap-start"
                  data-aos="fade-up"
                  data-aos-delay={Math.min(idx * 75, 400)}
                >
                  <ProductCard
                    id={product.id}
                    name={product.name}
                    price={product.price}
                    mrp={product.mrp}
                    imageUrl={product.imageUrl}
                    images={product.metadata?.images || []}
                    marks={product.marks || []}
                    badge={product.badge || product.metadata?.badge || ""}
                    description={product.description}
                    quantity={product.quantity || product.metadata?.quantity}
                    unit={product.unit || product.metadata?.unit}
                    variants={product.variants}
                    options={product.options}
                    links={product.links || []}
                    metadata={product.metadata}
                  />
                </div>
              ))
            ) : (
              <div className="w-full py-16 text-center text-sm text-muted-brand font-sans">
                No formulations currently found in this category.
              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
