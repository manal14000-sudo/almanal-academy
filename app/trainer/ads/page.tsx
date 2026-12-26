"use client";

import Link from "next/link";
import { ChangeEvent, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Loader2,
  Presentation,
  Save,
  Trash2,
} from "lucide-react";
import {
  AD_TRANSITIONS,
  MAX_AD_SLIDES,
  cleanSlides,
  safeAdLink,
  type AdTransition,
  type SiteAd,
} from "@/lib/site-ads";

const MAX_IMAGE_MB = 5;

function getAccessToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function encodeStoragePath(path: string) {
  return path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

function uniqueName(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return `${id}.${extension}`;
}

export default function TrainerAdsPage() {
  const [ads, setAds] = useState<SiteAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [busySlot, setBusySlot] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  useEffect(() => {
    loadAds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function authHeaders(extra?: Record<string, string>) {
    const token = getAccessToken();

    if (!supabaseUrl || !supabaseKey || !token) {
      throw new Error("انتهت جلسة تسجيل الدخول. يُرجى تسجيل الدخول مرة أخرى.");
    }

    return {
      apikey: supabaseKey,
      Authorization: `Bearer ${token}`,
      ...extra,
    };
  }

  async function loadAds() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/site_ads?select=*&order=slot.asc`,
        { headers: authHeaders() }
      );

      if (!response.ok) {
        throw new Error("تعذر تحميل الإعلانات.");
      }

      const rows: SiteAd[] = await response.json();

      setAds(
        rows.map((row) => ({
          ...row,
          slides: cleanSlides(row.slides),
        }))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر تحميل الإعلانات.");
    } finally {
      setLoading(false);
    }
  }

  function patchLocal(slot: number, change: Partial<SiteAd>) {
    setSuccess("");
    setAds((list) =>
      list.map((ad) => (ad.slot === slot ? { ...ad, ...change } : ad))
    );
  }

  function moveSlide(ad: SiteAd, from: number, to: number) {
    if (to < 0 || to >= ad.slides.length) {
      return;
    }

    const slides = [...ad.slides];
    const [item] = slides.splice(from, 1);
    slides.splice(to, 0, item);
    patchLocal(ad.slot, { slides });
  }

  async function addImages(ad: SiteAd, event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (files.length === 0) {
      return;
    }

    setError("");
    setSuccess("");

    const room = MAX_AD_SLIDES - ad.slides.length;

    if (room <= 0) {
      setError(`الحد ${MAX_AD_SLIDES} شرائح لكل إعلان.`);
      return;
    }

    const chosen = files.slice(0, room);

    for (const file of chosen) {
      if (!file.type.startsWith("image/")) {
        setError("الملف لازم يكون صورة.");
        return;
      }

      if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
        setError(`حجم الصورة أكبر من ${MAX_IMAGE_MB} ميجا.`);
        return;
      }
    }

    setBusySlot(ad.slot);

    try {
      const added = [];

      for (const file of chosen) {
        const path = `slot-${ad.slot}/${uniqueName(file)}`;

        const upload = await fetch(
          `${supabaseUrl}/storage/v1/object/ad-images/${encodeStoragePath(path)}`,
          {
            method: "POST",
            headers: authHeaders({
              "Content-Type": file.type,
              "x-upsert": "false",
            }),
            body: file,
          }
        );

        if (!upload.ok) {
          const body = await upload.json().catch(() => null);
          throw new Error(body?.message || "تعذر رفع الصورة.");
        }

        added.push({
          image_url: `${supabaseUrl}/storage/v1/object/public/ad-images/${encodeStoragePath(path)}`,
          caption: "",
        });
      }

      patchLocal(ad.slot, { slides: [...ad.slides, ...added] });

      if (files.length > room) {
        setError(
          `أضفت أول ${room} صور فقط، لأن الحد ${MAX_AD_SLIDES} شرائح لكل إعلان.`
        );
      } else {
        setSuccess("تم رفع الصور. يُرجى الضغط على «حفظ الإعلان» لتظهر في الموقع.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر رفع الصورة.");
    } finally {
      setBusySlot(null);
    }
  }

  async function saveAd(ad: SiteAd) {
    setError("");
    setSuccess("");

    const linkText = (ad.link_url || "").trim();
    const link = safeAdLink(linkText);

    if (linkText && !link) {
      setError("الرابط غير صحيح. يُرجى مثاله example.com أو https://example.com");
      return;
    }

    if (ad.is_active && ad.slides.length === 0) {
      setError("إضافة صورة واحدة على الأقل قبل تفعيل الإعلان.");
      return;
    }

    setBusySlot(ad.slot);

    try {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/site_ads?id=eq.${encodeURIComponent(ad.id)}`,
        {
          method: "PATCH",
          headers: authHeaders({
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          }),
          body: JSON.stringify({
            title: (ad.title || "").trim() || null,
            link_url: link,
            slides: ad.slides.map((s) => ({
              image_url: s.image_url,
              caption: (s.caption || "").trim() || null,
            })),
            transition: ad.transition,
            interval_seconds: Math.min(15, Math.max(2, Number(ad.interval_seconds) || 4)),
            is_active: ad.is_active,
            updated_at: new Date().toISOString(),
          }),
        }
      );

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.message || "تعذر حفظ الإعلان.");
      }

      patchLocal(ad.slot, { link_url: link });
      setSuccess(
        ad.is_active
          ? `تم حفظ الإعلان ${ad.slot}، وهو ظاهر الآن في الصفحة الرئيسية.`
          : `تم حفظ الإعلان ${ad.slot}، وهو مخفي حتى تفعيله.`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر حفظ الإعلان.");
    } finally {
      setBusySlot(null);
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#f2f7f6] text-[#1d3540]">
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 lg:px-10">
        <Link
          href="/trainer"
          className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
        >
          <ArrowRight size={17} />
          العودة إلى لوحة المدربة
        </Link>

        <section className="mb-8 overflow-hidden rounded-3xl bg-[#22404c] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-bold text-[#e3c27e]">
                إعدادات الواجهة العامة
              </p>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">الإعلانات</h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/75">
                ثلاث مساحات إعلانية في الصفحة الرئيسية. لكل إعلان صورة واحدة أو
                حتى {MAX_AD_SLIDES} شرائح تتقلب، مع رابط اختياري يفتح موقعك عند
                النقر.
              </p>
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-[#e3c27e]">
              <Presentation size={30} />
            </div>
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-800">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-[#4a6470]">
            <Loader2 className="animate-spin" size={22} />
            جاري تحميل الإعلانات...
          </div>
        ) : ads.length === 0 ? (
          <div className="rounded-3xl border border-[#cfe0dc] bg-white p-10 text-center text-[#4a6470]">
            لا توجد مساحات إعلانية بعد.
          </div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-3">
            {ads.map((ad) => {
              const busy = busySlot === ad.slot;

              return (
                <div
                  key={ad.id}
                  className="flex flex-col gap-5 rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold">الإعلان {ad.slot}</h2>

                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold">
                      <input
                        type="checkbox"
                        checked={ad.is_active}
                        onChange={(e) =>
                          patchLocal(ad.slot, { is_active: e.target.checked })
                        }
                        className="h-5 w-5 accent-[#2a6670]"
                      />
                      {ad.is_active ? "ظاهر في الموقع" : "مخفي"}
                    </label>
                  </div>

                  <label className="grid gap-1.5 text-sm font-bold">
                    عنوان قصير
                    <input
                      value={ad.title || ""}
                      onChange={(e) => patchLocal(ad.slot, { title: e.target.value })}
                      placeholder="مثال: استوديو التصميم"
                      className="input-style"
                    />
                  </label>

                  <label className="grid gap-1.5 text-sm font-bold">
                    رابط الموقع (اختياري)
                    <input
                      value={ad.link_url || ""}
                      onChange={(e) => patchLocal(ad.slot, { link_url: e.target.value })}
                      placeholder="example.com"
                      dir="ltr"
                      className="input-style"
                    />
                    <span className="text-xs font-medium text-[#4a6470]">
                      عند تركه فارغًا تظهر الصور فقط بدون نقر.
                    </span>
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="grid gap-1.5 text-sm font-bold">
                      طريقة التنقل
                      <select
                        value={ad.transition}
                        onChange={(e) =>
                          patchLocal(ad.slot, {
                            transition: e.target.value as AdTransition,
                          })
                        }
                        className="input-style"
                      >
                        {AD_TRANSITIONS.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="grid gap-1.5 text-sm font-bold">
                      ثواني لكل شريحة
                      <input
                        type="number"
                        min={2}
                        max={15}
                        value={ad.interval_seconds}
                        onChange={(e) =>
                          patchLocal(ad.slot, {
                            interval_seconds: Number(e.target.value),
                          })
                        }
                        className="input-style"
                      />
                    </label>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm font-bold">
                      <span>الشرائح</span>
                      <span className="text-[#4a6470]">
                        {ad.slides.length} من {MAX_AD_SLIDES}
                      </span>
                    </div>

                    <div className="grid gap-3">
                      {ad.slides.map((slide, i) => (
                        <div
                          key={`${slide.image_url}-${i}`}
                          className="flex items-center gap-3 rounded-2xl border border-[#e3efec] bg-[#f8fbfa] p-2"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={slide.image_url}
                            alt=""
                            className="h-14 w-20 shrink-0 rounded-xl object-cover"
                          />

                          <input
                            value={slide.caption || ""}
                            onChange={(e) => {
                              const slides = [...ad.slides];
                              slides[i] = { ...slides[i], caption: e.target.value };
                              patchLocal(ad.slot, { slides });
                            }}
                            placeholder="سطر يظهر على الصورة (اختياري)"
                            className="input-style min-w-0 flex-1 !py-2 text-sm"
                          />

                          <div className="flex shrink-0 flex-col">
                            <button
                              type="button"
                              aria-label="تقديم الشريحة"
                              onClick={() => moveSlide(ad, i, i - 1)}
                              disabled={i === 0}
                              className="rounded-lg p-1 text-[#4a6470] disabled:opacity-30"
                            >
                              <ArrowUp size={15} />
                            </button>
                            <button
                              type="button"
                              aria-label="تأخير الشريحة"
                              onClick={() => moveSlide(ad, i, i + 1)}
                              disabled={i === ad.slides.length - 1}
                              className="rounded-lg p-1 text-[#4a6470] disabled:opacity-30"
                            >
                              <ArrowDown size={15} />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label="حذف الشريحة"
                            onClick={() =>
                              patchLocal(ad.slot, {
                                slides: ad.slides.filter((_, k) => k !== i),
                              })
                            }
                            className="shrink-0 rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>

                    {ad.slides.length < MAX_AD_SLIDES && (
                      <label
                        className={`mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#cfe0dc] px-4 py-4 text-sm font-bold text-[#2a6670] hover:bg-[#f2f7f6] ${
                          busy ? "pointer-events-none opacity-60" : ""
                        }`}
                      >
                        {busy ? (
                          <Loader2 className="animate-spin" size={18} />
                        ) : (
                          <ImagePlus size={18} />
                        )}
                        إضافة صور (يمكن اختيار أكثر من صورة)
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => addImages(ad, e)}
                        />
                      </label>
                    )}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => saveAd(ad)}
                      disabled={busy}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1d3540] px-4 py-3 font-bold text-white disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2 className="animate-spin" size={17} />
                      ) : (
                        <Save size={17} />
                      )}
                      حفظ الإعلان
                    </button>

                    {safeAdLink(ad.link_url) && (
                      <a
                        href={safeAdLink(ad.link_url) || undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#cfe0dc] px-3 py-3 text-sm font-bold text-[#2a6670]"
                      >
                        تجربة الرابط
                        <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
