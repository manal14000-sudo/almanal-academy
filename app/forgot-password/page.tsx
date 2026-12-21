"use client";

import { BrandMark } from "@/components/brand-mark";
import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Mail,
  Send,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSent(false);

    if (!email.trim()) {
      setError("فضلاً اكتبي البريد الإلكتروني.");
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
      const redirectTo =
        `${window.location.origin}/reset-password`;

      const response = await fetch(
        `${supabaseUrl}/auth/v1/recover?redirect_to=${encodeURIComponent(
          redirectTo
        )}`,
        {
          method: "POST",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
          }),
        }
      );

      if (!response.ok) {
        let message =
          "تعذر إرسال رابط استعادة كلمة المرور.";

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

      setSent(true);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "حدث خطأ أثناء إرسال رابط الاستعادة."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <main
        dir="rtl"
        className="aamaq-home flex min-h-screen items-center justify-center bg-[var(--s1)] px-5 text-[var(--ink)]"
      >
        <div className="w-full max-w-xl rounded-3xl border border-[var(--line)] bg-[var(--card)] p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--s2)] text-[var(--accent)]">
            <CheckCircle2 size={32} />
          </div>

          <h1 className="text-2xl font-bold">
            تم إرسال رابط الاستعادة
          </h1>

          <p className="mt-3 leading-8 text-[var(--mut)]">
            إذا كان البريد الإلكتروني مرتبطًا بحساب
            في الأكاديمية، فسيصلك رابط لتعيين كلمة
            مرور جديدة.
          </p>

          <p
            dir="ltr"
            className="mt-3 font-bold text-[var(--accent)]"
          >
            {email}
          </p>

          <div className="mt-7 space-y-3">
            <Link
              href="/login"
              className="flex w-full items-center justify-center rounded-xl bg-[var(--btn)] px-6 py-3 font-bold text-[var(--btn-ink)]"
            >
              العودة إلى تسجيل الدخول
            </Link>

            <button
              type="button"
              onClick={() => {
                setSent(false);
                setError("");
              }}
              className="w-full rounded-xl border border-[var(--accent)] px-6 py-3 font-bold text-[var(--accent)]"
            >
              إعادة المحاولة
            </button>
          </div>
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
        <section className="relative hidden overflow-hidden bg-[var(--s3)] p-12 text-white lg:flex lg:flex-col lg:justify-between">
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
              استعادة كلمة المرور
            </h2>

            <p className="mt-5 max-w-xl text-lg leading-8 text-white/75">
              أدخلي البريد الإلكتروني المرتبط
              بحسابك وسنرسل لك رابطًا آمنًا لتعيين
              كلمة مرور جديدة.
            </p>
          </div>

          <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm leading-7 text-white/80">
              افتحي الرابط المرسل إلى بريدك ثم
              اختاري كلمة مرور جديدة لحسابك.
            </p>
          </div>
        </section>

        {/* نموذج الاستعادة */}
        <section className="flex items-center justify-center px-5 py-10 lg:px-12">
          <div className="w-full max-w-xl">
            <Link
              href="/login"
              className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)]"
            >
              <ArrowRight size={16} />
              العودة إلى تسجيل الدخول
            </Link>

            <div className="mb-8">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--chip)] text-[var(--accent)]">
                <KeyRound size={26} />
              </div>

              <p className="mb-2 text-sm font-bold text-[var(--accent)]">
                نسيت كلمة المرور؟
              </p>

              <h1 className="text-3xl font-bold lg:text-4xl">
                استعادة الحساب
              </h1>

              <p className="mt-3 leading-7 text-[var(--mut)]">
                أدخلي البريد الإلكتروني المسجل في
                الأكاديمية وسيتم إرسال رابط استعادة
                كلمة المرور.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-2xl border border-[#f1cccc] bg-[#fff1f1] p-4 text-sm font-bold text-[#b94a4a]">
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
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
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--mut)]"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    placeholder="name@example.com"
                    className="input-style pr-12"
                    name="email"
                    autoComplete="username"
                    inputMode="email"
                    disabled={loading}
                    required
                    dir="ltr"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--btn)] px-5 py-3.5 font-bold text-[var(--btn-ink)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={18} />

                {loading
                  ? "جاري إرسال الرابط..."
                  : "إرسال رابط الاستعادة"}
              </button>
            </form>

            <div className="mt-6 rounded-2xl bg-[var(--chip)] p-4 text-sm leading-7 text-[var(--chip-ink)]">
              لأسباب أمنية لن نوضح ما إذا كان البريد
              مسجلًا أم لا. إذا كان مرتبطًا بحساب،
              فسيصل إليه رابط الاستعادة.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
