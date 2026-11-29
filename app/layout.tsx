import type { Metadata, Viewport } from "next";
import "./globals.css";
import { UiEffects } from "@/components/ui-effects";
import PwaRegister from "@/components/PwaRegister";
import ThemeToggle from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "أكاديمية أعماق للتدريب والتطوير",
  description:
    "برامج تدريبية في التداول وتطوير الذات والتطوير المهني والتقنية والتعليم. حضوري وعن بُعد مباشر وغير متزامن.",
  applicationName: "أكاديمية أعماق",
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "أعماق", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#123552",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(localStorage.getItem("academy_theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}',
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <UiEffects />
        <PwaRegister />
        <ThemeToggle />
      </body>
    </html>
  );
}
