"use client";

import Link from "next/link";
import { useGiftsAccess, canSeeGifts } from "@/components/useGiftsAccess";
import { BrandMark } from "@/components/brand-mark";
import { LogIn } from "lucide-react";

// رأس صفحتي التقويم وهديتي، بنفس شكل رأس الصفحة الرئيسية
export default function SchoolHeader({ current }: { current: "calendar" | "gifts" }) {
  const access = useGiftsAccess();
  const item = (href: string, label: string, on: boolean) => (
    <Link href={href} aria-current={on ? "page" : undefined} className={on ? "text-[var(--accent)]" : ""}>
      {label}
    </Link>
  );
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--s1)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
        <Link href="/" className="flex items-center gap-3">
          <BrandMark size={46} />
          <div>
            <p className="dive-title text-lg">أعماق</p>
            <p className="text-[12px] text-[var(--mut)]">للتدريب والتطوير</p>
          </div>
        </Link>
        <nav className="flex flex-wrap items-center gap-5 text-[15px] font-bold">
          {item("/", "الرئيسية", false)}
          {item("/courses", "جميع الدورات", false)}
          {item("/calendar", "التقويم الدراسي", current === "calendar")}
          {canSeeGifts(access) && item("/gifts", "هديتي", current === "gifts")}
        </nav>
        <Link
          href="/login"
          className="hidden items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-4 py-2.5 text-sm font-bold sm:flex"
        >
          <LogIn size={16} />
          تسجيل الدخول
        </Link>
      </div>
    </header>
  );
}
