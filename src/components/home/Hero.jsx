"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";

const IMAGES = [
  {
    src: "/hero1.webp",
    alt: "Javeo Natural Hair Care - Revitalize & Restore Keratin and Botox Hair Mask",
  },
  {
    src: "/hero2.webp",
    alt: "Javeo Beauty & Spa - Aroma Therapy Manicure Pedicure Regime",
  },
  {
    src: "/hero3.webp",
    alt: "Javeo Hair Care - Natural Vinegar Gel Hair Color",
  },
  {
    src: "/hero4.webp",
    alt: "Javeo Skincare Essentials - Pure Natural Fruits Face Wash & Rose Skin Toner",
  },
];

export default function Hero() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % IMAGES.length);
    }, 4500); // Cycle every 4.5 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative w-full aspect-[16/9] sm:aspect-auto sm:h-[320px] md:h-[420px] lg:h-[520px] overflow-hidden bg-accent-brand-light">
      {/* Images container with fade transition */}
      {IMAGES.map((item, idx) => (
        <div
          key={item.src}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0"
          }`}
        >
          <Image
            src={item.src}
            alt={item.alt}
            fill
            priority={idx === 0}
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      ))}

      {/* Slide Indicators / Dots */}
      <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-2.5 sm:gap-3">
        {IMAGES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2.5 w-2.5 rounded-full transition-all duration-300 cursor-pointer ${idx === currentIndex ? "bg-white w-6" : "bg-white/40 hover:bg-white/70"
              }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
