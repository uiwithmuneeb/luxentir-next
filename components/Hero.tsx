"use client";

import { useEffect, useState } from "react";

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

  const currentIndex = activeIndex % slides.length;

  const hasMobileBanners = slides.some(
    (banner) => Boolean(banner.mobileImage?.trim())
  );

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <section
      className={`hero hero-image-only ${
        hasMobileBanners ? "has-mobile-banners" : ""
      }`}
    >
      {slides.map((banner, index) => (
        <div
          className={`hero-slide ${
            index === currentIndex ? "active" : ""
          }`}
          key={banner.id}
          aria-hidden={index !== currentIndex}
        >
          <picture>
            {banner.mobileImage?.trim() && (
              <source
                media="(max-width: 768px)"
                srcSet={banner.mobileImage.trim()}
              />
            )}

            <img
              src={banner.image}
              alt={banner.title}
            />
          </picture>
        </div>
      ))}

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