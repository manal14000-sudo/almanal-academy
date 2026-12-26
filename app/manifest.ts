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
    background_color: "#f1f4f8",
    theme_color: "#142949",
    orientation: "any",
    lang: "ar",
    dir: "rtl",
    icons: [
      { src: "/pwa-icon?s=192&v=3", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon?s=512&v=3", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon?s=512&m=1&v=3", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
