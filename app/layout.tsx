import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./dark.css";
import "./navy.css";
import { UiEffects } from "@/components/ui-effects";
import PwaRegister from "@/components/PwaRegister";
import ThemeToggle from "@/components/ThemeToggle";
import UpdateNotice from "@/components/UpdateNotice";
import InstallAppButton from "@/components/InstallAppButton";

export const metadata: Metadata = {
  title: "أعماق للتدريب والتطوير",
  description:
    "برامج تدريبية في التداول وتطوير الذات والتطوير المهني والتقنية والتعليم. حضوري وعن بُعد مباشر وغير متزامن.",
  applicationName: "أعماق",
  icons: { apple: "/icons/apple-touch-icon-v2.png" },
  appleWebApp: { capable: true, title: "أعماق", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#142949",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Alexandria:wght@600;800&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(localStorage.getItem("academy_theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}' +
              'window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__aamaqBip=e;window.dispatchEvent(new Event("aamaq-bip"))});' +
              'window.addEventListener("appinstalled",function(){window.__aamaqBip=null;window.dispatchEvent(new Event("aamaq-bip"))});',
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <UiEffects />
        <PwaRegister />
        <ThemeToggle />
        <UpdateNotice />
        <InstallAppButton />
      </body>
    </html>
  );
}
