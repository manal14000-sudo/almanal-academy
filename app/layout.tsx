import type { Metadata } from "next";
import "./globals.css";
import { UiEffects } from "@/components/ui-effects";

export const metadata: Metadata = {
  title: "أكاديمية أعماق للتدريب والتطوير",
  description:
    "برامج تدريبية في التداول وتطوير الذات والتطوير المهني والتقنية والتعليم. حضوري وعن بُعد مباشر وغير متزامن.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        <UiEffects />
      </body>
    </html>
  );
}
