"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

const FACIAL_KITS = [
  {
    title: "Javeo Radiant Gold Facial Kit - 75 Gm",
    imageUrl: "/facial-kit-gold.webp",
    href: "/products?id=156",
  },
  {
    title: "Javeo Diamond Facial Kit - 75 Gm",
    imageUrl: "/facial-kit-diamond.webp",
    href: "/products?id=157",
  },
  {
    title: "Javeo White Lilly Facial Kit - 75 Gm",
    imageUrl: "/facial-kit-white-lily.webp",
    href: "/products?id=159",
  },
  {
    title: "Javeo Korean Glass Rice Water Facial Kit - 75 Gm",
    imageUrl: "/facial-kit-korean-glass.webp",
    href: "/products?id=158",
  },
];

export default function FacialKitShowcaseSection() {
  return (
    <section id="facial-kits" className="bg-white py-12 sm:py-16 border-t border-border-brand/40 overflow-hidden">
      <div className="w-full px-4 sm:px-8 md:px-12">

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-8 sm:mb-10 gap-4" data-aos="fade-up">
          <div className="max-w-xl">
            <span className="text-[11px] font-bold tracking-widest uppercase text-primary-brand font-sans">
              Science of Radiance
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-wide text-foreground mt-2">
              Luxury Facial Kits
            </h2>
            <div className="h-[1.5px] w-12 bg-primary-brand mt-4" />
          </div>

          <Link
            href="/shop?category=facial%20kit"
            prefetch={false}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-brand hover:text-foreground transition-colors group shrink-0"
          >
            <span>Explore All Facial Kits</span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {/* 4 Images in a Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {FACIAL_KITS.map((kit, idx) => (
            <Link
              key={kit.imageUrl}
              href={kit.href}
              prefetch={false}
              aria-label={`View ${kit.title}`}
              data-aos="fade-up"
              data-aos-delay={idx * 75}
              className="group relative aspect-[3/4] w-full overflow-hidden rounded-2xl sm:rounded-[1.75rem] border border-border-brand/30 shadow-xs transition-all duration-500 hover:shadow-lg cursor-pointer block bg-neutral-100"
            >
              <Image
                src={kit.imageUrl}
                alt={`Javeo ${kit.title}`}
                fill
                loading="lazy"
                decoding="async"
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
