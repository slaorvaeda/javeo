"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";

const IMAGES = [
  {
    src: "/hero-slide-1.webp",
    alt: "Javeo Natural Hair Care - Revitalize & Restore Keratin and Botox Hair Mask",
  },
  {
    src: "/hero-slide-2.webp",
    alt: "Javeo Hair Care - Natural Vinegar Gel Hair Color",
  },
  {
    src: "/hero-slide-3.webp",
    alt: "Javeo Skincare Essentials - Pure Natural Fruits Face Wash & Rose Skin Toner",
  },
  {
    src: "/hero-slide-4.webp",
    alt: "Javeo Korean Glass Facial Kit - Exfoliate, Rejuvenate & Protect",
  },
  {
    src: "/hero-slide-5.webp",
    alt: "Javeo Shaving Gel - Smooth Shave, Cool Feel & Fresh Look",
  }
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
    <section className="relative w-full max-w-[1920px] mx-auto aspect-[288/100] min-h-[145px] sm:min-h-0 overflow-hidden bg-accent-brand-light">
      {/* Images container with fade transition */}
      {IMAGES.map((item, idx) => (
        <div
          key={item.src}
          className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-in-out ${idx === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
        >
          <Image
            src={item.src}
            alt={item.alt}
            fill
            priority={idx === 0}
            loading={idx === 0 ? undefined : "lazy"}
            fetchPriority={idx === 0 ? "high" : "low"}
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      ))}

      {/* Slide Indicators / Dots */}
      <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2 sm:gap-2.5">
        {IMAGES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer ${idx === currentIndex ? "bg-white w-5 sm:w-6" : "w-2 sm:w-2.5 bg-white/40 hover:bg-white/70"
              }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
