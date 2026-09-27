"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  Mail,
} from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (!email.trim()) {
      setError("فضلاً اكتبي البريد الإلكتروني.");
      return;
    }

    if (!password) {
      setError("فضلاً اكتبي كلمة المرور.");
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
      const response = await fetch(
        `${supabaseUrl}/auth/v1/token?grant_type=password`,
        {
          method: "POST",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        let message =
          "البريد الإلكتروني أو كلمة المرور غير صحيحة.";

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

        throw new Error(message);
      }

      if (!result?.access_token) {
        throw new Error(
          "تعذر إنشاء جلسة تسجيل الدخول."
        );
      }

      const storage = rememberMe
        ? localStorage
        : sessionStorage;

      localStorage.removeItem(
        "academy_access_token"
      );
      localStorage.removeItem(
        "academy_refresh_token"
      );
      localStorage.removeItem("academy_user");

      sessionStorage.removeItem(
        "academy_access_token"
      );
      sessionStorage.removeItem(
        "academy_refresh_token"
      );
      sessionStorage.removeItem(
        "academy_user"
      );

      storage.setItem(
        "academy_access_token",
        result.access_token
      );

      if (result.refresh_token) {
        storage.setItem(
          "academy_refresh_token",
          result.refresh_token
        );
      }

      if (result.user) {
        storage.setItem(
          "academy_user",
          JSON.stringify(result.user)
        );
      }

      storage.setItem(
        "academy_remember_me",
        rememberMe ? "true" : "false"
      );

      window.location.href = "/trainer";
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("حدث خطأ أثناء تسجيل الدخول.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* الجانب التعريفي */}
        <section className="relative hidden overflow-hidden bg-[#123552] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full border-[50px] border-white/5" />

          <div className="absolute -bottom-24 right-20 h-72 w-72 rounded-full bg-[#b88739]/10 blur-2xl" />

          <div className="relative z-10">
            <div className="mb-12">
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#b88739] text-2xl font-bold">
                م
              </div>

              <h1 className="text-3xl font-bold">
                أكاديمية المنال
              </h1>

              <p className="mt-2 text-[#e6c791]">
                للتدريب والتطوير
              </p>
            </div>

            <h2 className="max-w-xl text-4xl font-bold leading-[1.4]">
              مرحبًا بعودتك
            </h2>

            <p className="mt-5 max-w-xl text-lg leading-8 text-white/75">
              سجّلي الدخول للوصول إلى الدورات
              التدريبية والملفات والمحتوى المتاح
              في حسابك.
            </p>
          </div>

          <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm leading-7 text-white/80">
              يمكنك تفعيل خيار تذكرني على هذا الجهاز
              للبقاء مسجلة الدخول في المرات القادمة.
            </p>
          </div>
        </section>

        {/* تسجيل الدخول */}
        <section className="flex items-center justify-center px-4 py-8 sm:px-6 md:px-10 lg:px-12">
          <div className="w-full max-w-xl">
            <Link
              href="/"
              className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e] sm:mb-8"
            >
              <ArrowRight size={16} />
              العودة إلى الرئيسية
            </Link>

            <div className="mb-7 sm:mb-8">
              <p className="mb-2 text-sm font-bold text-[#a8752e]">
                تسجيل الدخول
              </p>

              <h1 className="text-3xl font-bold sm:text-4xl">
                الدخول إلى الحساب
              </h1>

              <p className="mt-3 leading-7 text-[#758397]">
                أدخلي البريد الإلكتروني وكلمة المرور
                للدخول إلى الأكاديمية.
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
              {/* البريد */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  البريد الإلكتروني
                  <span className="mr-1 text-red-500">
                    *
                  </span>
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    placeholder="name@example.com"
                    className="input-style pr-12"
                    disabled={loading}
                    required
                    dir="ltr"
                  />
                </div>
              </div>

              {/* كلمة المرور */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  كلمة المرور
                  <span className="mr-1 text-red-500">
                    *
                  </span>
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="أدخلي كلمة المرور"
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
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7c8898]"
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

              {/* تذكرني + نسيت كلمة المرور */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-bold text-[#3d4a5c]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) =>
                      setRememberMe(
                        event.target.checked
                      )
                    }
                    className="h-5 w-5 cursor-pointer accent-[#b88739]"
                  />

                  تذكرني على هذا الجهاز
                </label>

                <Link
                  href="/forgot-password"
                  className="text-sm font-bold text-[#a8752e]"
                >
                  نسيت كلمة المرور؟
                </Link>
              </div>

              {/* الدخول */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3.5 font-bold text-white transition hover:bg-[#173e61] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogIn size={18} />

                {loading
                  ? "جاري تسجيل الدخول..."
                  : "تسجيل الدخول"}
              </button>

              <p className="text-center text-sm text-[#758397]">
                ليس لديك عضوية؟
                <Link
                  href="/register"
                  className="mr-1 font-bold text-[#a8752e]"
                >
                  إرسال طلب عضوية
                </Link>
              </p>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
