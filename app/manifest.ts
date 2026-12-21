import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "أعماق للتدريب والتطوير",
    short_name: "أعماق",
    description: "برامج تدريبية ولقاءات مباشرة.",
    start_url: "/login",
    scope: "/",
    display: "standalone",
    background_color: "#edf4f2",
    theme_color: "#0f4a57",
    orientation: "any",
    lang: "ar",
    dir: "rtl",
    icons: [
      { src: "/icons/icon-192-v2.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512-v2.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512-v2.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
