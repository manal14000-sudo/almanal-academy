export type AdSlide = {
  image_url: string;
  caption?: string | null;
};

export type AdTransition = "fade" | "slide" | "zoom";

export type SiteAd = {
  id: string;
  slot: number;
  title: string | null;
  link_url: string | null;
  slides: AdSlide[];
  transition: AdTransition;
  interval_seconds: number;
  is_active: boolean;
};

export const MAX_AD_SLIDES = 15;

export const AD_TRANSITIONS: { value: AdTransition; label: string }[] = [
  { value: "fade", label: "تلاشي" },
  { value: "slide", label: "انزلاق" },
  { value: "zoom", label: "تكبير" },
];

/* يقبل الرابط فقط إذا كان http أو https */
export function safeAdLink(raw: string | null | undefined) {
  const value = (raw || "").trim();

  if (!value) {
    return null;
  }

  const withScheme = /^https?:\/\//i.test(value)
    ? value
    : `https://${value}`;

  try {
    const url = new URL(withScheme);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

export function cleanSlides(value: unknown): AdSlide[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (s): s is AdSlide =>
        !!s &&
        typeof s === "object" &&
        typeof (s as AdSlide).image_url === "string" &&
        (s as AdSlide).image_url.length > 0
    )
    .slice(0, MAX_AD_SLIDES);
}
