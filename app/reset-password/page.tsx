"use client";

import { BrandMark } from "@/components/brand-mark";
import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess(false);

    if (!password) {
      setError("فضلاً أدخلي كلمة المرور الجديدة.");
      return;
    }

    if (password.length < 8) {
      setError("يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.");
      return;
    }

    if (password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين.");
      return;
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      setError("إعدادات Supabase غير مكتملة.");
      return;
    }

    setLoading(true);

    try {
      const hashParams = new URLSearchParams(
        window.location.hash.replace("#", "")
      );

      const searchParams = new URLSearchParams(
        window.location.search
      );

      const accessToken =
        hashParams.get("access_token") ||
        searchParams.get("access_token");

      if (!accessToken) {
        throw new Error(
          "رابط استعادة كلمة المرور غير صالح أو انتهت صلاحيته."
        );
      }

      const response = await fetch(
        `${supabaseUrl}/auth/v1/user`,
        {
          method: "PUT",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            password,
          }),
        }
      );

      if (!response.ok) {
        let message =
          "تعذر تحديث كلمة المرور.";

        try {
          const result = await response.json();

          if (
            typeof result?.msg === "string" &&
            result.msg
          ) {
            message = result.msg;
          }

          if (
            typeof result?.message === "string" &&
            result.message
          ) {
            message = result.message;
          }
        } catch {
          // نستخدم الرسالة الافتراضية
        }

        throw new Error(message);
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "حدث خطأ أثناء تحديث كلمة المرور."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <main
        dir="rtl"
        className="aamaq-home flex min-h-screen items-center justify-center bg-[var(--s1)] px-4 py-8 text-[var(--ink)] sm:px-6"
      >
        <div className="w-full max-w-xl rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 text-center shadow-sm sm:p-8 md:p-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--s2)] text-[var(--accent)]">
            <CheckCircle2 size={32} />
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            تم تحديث كلمة المرور
          </h1>

          <p className="mt-3 leading-8 text-[var(--mut)]">
            تم تعيين كلمة المرور الجديدة بنجاح.
            يمكنك الآن تسجيل الدخول إلى حسابك.
          </p>

          <Link
            href="/login"
            className="mt-7 flex w-full items-center justify-center rounded-xl bg-[var(--btn)] px-6 py-3.5 font-bold text-[var(--btn-ink)]"
          >
            تسجيل الدخول
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="aamaq-home min-h-screen bg-[var(--s1)] text-[var(--ink)]"
    >
      <div className="aamaq-home grid min-h-screen lg:grid-cols-2">
        {/* الجانب التعريفي */}
        <section className="relative hidden overflow-hidden bg-[var(--s3)] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full border-[50px] border-white/5" />

          <div className="absolute -bottom-24 right-20 h-72 w-72 rounded-full bg-white/5 blur-2xl" />

          <div className="relative z-10">
            <div className="mb-12">
              <BrandMark size={56} className="mb-4" />

              <h1 className="text-3xl font-bold">
                أعماق
              </h1>

              <p className="mt-2 text-[var(--s3-mut)]">
                للتدريب والتطوير
              </p>
            </div>

            <h2 className="max-w-xl text-4xl font-bold leading-[1.4]">
              تعيين كلمة مرور جديدة
            </h2>

            <p className="mt-5 max-w-xl text-lg leading-8 text-white/75">
              اختاري كلمة مرور جديدة وآمنة لحسابك
              في الأكاديمية.
            </p>
          </div>

          <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={22}
                className="mt-1 shrink-0 text-[var(--s3-mut)]"
              />

              <p className="text-sm leading-7 text-white/80">
                يفضل استخدام كلمة مرور قوية تحتوي
                على أحرف وأرقام ورموز، وعدم مشاركتها
                مع أي شخص.
              </p>
            </div>
          </div>
        </section>

        {/* النموذج */}
        <section className="flex items-center justify-center px-4 py-8 sm:px-6 md:px-10 lg:px-12">
          <div className="w-full max-w-xl">
            <Link
              href="/login"
              className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] sm:mb-8"
            >
              <ArrowRight size={16} />
              العودة إلى تسجيل الدخول
            </Link>

            <div className="mb-7 sm:mb-8">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--chip)] text-[var(--accent)]">
                <KeyRound size={26} />
              </div>

              <p className="mb-2 text-sm font-bold text-[var(--accent)]">
                استعادة الحساب
              </p>

              <h1 className="text-3xl font-bold sm:text-4xl">
                كلمة مرور جديدة
              </h1>

              <p className="mt-3 leading-7 text-[var(--mut)]">
                أدخلي كلمة المرور الجديدة ثم أعيدي
                كتابتها للتأكيد.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-2xl border border-[#f1cccc] bg-[#fff1f1] p-4 text-sm font-bold leading-6 text-[#b94a4a]">
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              {/* كلمة المرور الجديدة */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  كلمة المرور الجديدة
                  <span className="mr-1 text-red-500">
                    *
                  </span>
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--mut)]"
                  />

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="أدخلي كلمة المرور الجديدة"
                    name="new-password"
                    autoComplete="new-password"
                    className="input-style px-12"
                    disabled={loading}
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (current) => !current
                      )
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--mut)]"
                    aria-label={
                      showPassword
                        ? "إخفاء كلمة المرور"
                        : "إظهار كلمة المرور"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* تأكيد كلمة المرور */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  تأكيد كلمة المرور
                  <span className="mr-1 text-red-500">
                    *
                  </span>
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--mut)]"
                  />

                  <input
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(
                        event.target.value
                      )
                    }
                    placeholder="أعيدي كتابة كلمة المرور"
                    name="confirm-password"
                    autoComplete="new-password"
                    className="input-style px-12"
                    disabled={loading}
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(
                        (current) => !current
                      )
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--mut)]"
                    aria-label={
                      showConfirmPassword
                        ? "إخفاء كلمة المرور"
                        : "إظهار كلمة المرور"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-[var(--chip)] p-4 text-sm leading-7 text-[var(--chip-ink)]">
                يجب أن تكون كلمة المرور مكونة من
                8 أحرف على الأقل.
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[var(--btn)] px-5 py-3.5 font-bold text-[var(--btn-ink)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "جاري تحديث كلمة المرور..."
                  : "حفظ كلمة المرور الجديدة"}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
