"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { normalizeBannerLink } from "@/lib/banner-links";

type Banner = {
  id: number;
  title: string;
  subtitle?: string | null;
  image: string;
  mobileImage?: string | null;
  buttonText?: string | null;
  buttonLink?: string | null;
};

export default function Hero({
  banners = [],
}: {
  banners?: Banner[];
}) {
  const fallbackBanner: Banner = {
    id: 0,
    title: "Western luxury boutique soul.",
    image:
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1800&q=85",
  };

  const slides = banners.length > 0 ? banners : [fallbackBanner];

  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const currentIndex = activeIndex % slides.length;

  const hasMobileBanners = slides.some(
    (banner) => Boolean(banner.mobileImage?.trim())
  );

  useEffect(() => {
    if (slides.length <= 1 || hovered || focused) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length, hovered, focused]);

  return (
    <section
      className={`hero hero-image-only ${
        hasMobileBanners ? "has-mobile-banners" : ""
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      {slides.map((banner, index) => {
        const active = index === currentIndex;
        const href = normalizeBannerLink(banner.buttonLink);

        const title =
          banner.title?.trim() || "Luxentir Banner";

        const artwork = (
          <picture>
            {banner.mobileImage?.trim() && (
              <source
                media="(max-width: 768px)"
                srcSet={banner.mobileImage.trim()}
              />
            )}

            <img
              src={banner.image}
              alt={title}
            />
          </picture>
        );

        return (
          <div
            className={`hero-slide ${active ? "active" : ""}`}
            key={banner.id}
            aria-hidden={!active}
          >
            {active && href ? (
              <Link
                href={href}
                prefetch={false}
                className="hero-banner-link"
                aria-label={`Open ${title}`}
              >
                {artwork}
              </Link>
            ) : (
              artwork
            )}
          </div>
        );
      })}

      {slides.length > 1 && (
        <div className="hero-dots">
          {slides.map((banner, index) => (
            <button
              key={banner.id}
              type="button"
              className={index === currentIndex ? "active" : ""}
              onClick={() => setActiveIndex(index)}
              aria-label={`Go to banner ${index + 1}`}
              aria-pressed={index === currentIndex}
            />
          ))}
        </div>
      )}
    </section>
  );
}