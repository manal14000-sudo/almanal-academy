"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { cleanSlides, safeAdLink, type SiteAd } from "@/lib/site-ads";

export function AdCard({ ad }: { ad: SiteAd }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = ad.slides;
  const link = safeAdLink(ad.link_url);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused) {
      return;
    }

    const ms = Math.min(15, Math.max(2, ad.interval_seconds || 4)) * 1000;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % count),
      ms
    );

    return () => window.clearInterval(timer);
  }, [count, paused, ad.interval_seconds]);

  if (count === 0) {
    return null;
  }

  const current = slides[index % count];

  const frame = (
    <div
      className={`ad-frame ad-t-${ad.transition}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {slides.map((slide, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${slide.image_url}-${i}`}
            src={slide.image_url}
            alt={slide.caption || ad.title || "إعلان"}
            loading={i === 0 ? "eager" : "lazy"}
            className={`ad-img ${i === index % count ? "is-on" : ""} ${
              i < index % count ? "is-past" : ""
            }`}
          />
        ))}

        {current.caption && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-10">
            <p key={index} className="ad-caption text-lg font-bold text-white">
              {current.caption}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <span className="truncate font-bold text-[var(--ink)]">
          {ad.title || "\u00a0"}
        </span>

        {link && (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--gold)] px-3 py-1 text-xs font-bold text-[var(--gold-ink)]">
            زيارة الموقع
            <ExternalLink size={13} />
          </span>
        )}
      </div>

      {count > 1 && (
        <div className="flex justify-center gap-1.5 pb-3">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`الشريحة ${i + 1}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIndex(i);
              }}
              className={`h-1.5 rounded-full transition-all ${
                i === index % count
                  ? "w-6 bg-[var(--accent)]"
                  : "w-1.5 bg-[var(--line)]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );

  if (!link) {
    return frame;
  }

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-3xl transition hover:-translate-y-1"
    >
      {frame}
    </a>
  );
}

export function useActiveAds() {
  const [ads, setAds] = useState<SiteAd[]>([]);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      return;
    }

    fetch(
      `${url}/rest/v1/site_ads?select=*&is_active=eq.true&order=slot.asc`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` } }
    )
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: SiteAd[]) =>
        setAds(
          (Array.isArray(rows) ? rows : [])
            .map((row) => ({ ...row, slides: cleanSlides(row.slides) }))
            .filter((row) => row.slides.length > 0)
        )
      )
      .catch(() => setAds([]));
  }, []);

  return ads;
}

/* بطاقة «خدماتنا» في الجانب التعريفي لصفحات الدخول والتسجيل */
export function ServicesPanel() {
  const ads = useActiveAds();

  if (ads.length === 0) {
    return null;
  }

  return (
    <div className="relative z-10 my-8 w-full max-w-md">
      <span className="mb-3 inline-flex rounded-full bg-[var(--gold)] px-4 py-1 text-sm font-bold text-[var(--gold-ink)]">
        خدماتنا
      </span>
      <AdCard ad={ads[0]} />
    </div>
  );
}

export default function AdsShowcase() {
  const ads = useActiveAds();

  if (ads.length === 0) {
    return null;
  }

  return (
    <section id="ads" className="scroll-mt-24 bg-[var(--s2)] py-14 sm:py-16">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8">
          <span className="dive-depth">إعلانات</span>
          <h2 className="dive-title mt-2 text-3xl sm:text-4xl">
            خدمات وشركاء
          </h2>
        </div>

        <div
          className={`grid gap-6 ${
            ads.length === 1
              ? "mx-auto max-w-xl"
              : ads.length === 2
              ? "sm:grid-cols-2"
              : "sm:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {ads.map((ad) => (
            <AdCard key={ad.id} ad={ad} />
          ))}
        </div>
      </div>
    </section>
  );
}
