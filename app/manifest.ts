import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "أكاديمية أعماق للتدريب والتطوير",
    short_name: "أكاديمية أعماق",
    description: "برامج تدريبية ولقاءات مباشرة وشهادات.",
    start_url: "/login",
    scope: "/",
    display: "standalone",
    background_color: "#f8f5ef",
    theme_color: "#123552",
    orientation: "any",
    lang: "ar",
    dir: "rtl",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
