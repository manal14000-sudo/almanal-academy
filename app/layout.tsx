import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { UiEffects } from "@/components/ui-effects";

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "أكاديمية المنال للتدريب والتطوير",
  description:
    "برامج تدريبية في التداول وتطوير الذات والتطوير المهني والتقنية والتعليم. حضوري وعن بُعد مباشر وغير متزامن.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${plexArabic.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <UiEffects />
      </body>
    </html>
  );
}
