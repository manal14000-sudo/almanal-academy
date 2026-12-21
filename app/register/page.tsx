"use client";

import { BrandMark } from "@/components/brand-mark";
import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useState,
} from "react";

import {
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function signupErrorMessage(code: string, msg: string) {
  const m = `${code} ${msg}`.toLowerCase();
  if (m.includes("rate_limit") || m.includes("rate limit") || m.includes("security purposes"))
    return "المحاولات كثيرة الآن، انتظري دقيقة ثم أعيدي المحاولة.";
  if (m.includes("weak_password") || m.includes("password"))
    return "كلمة المرور ضعيفة. استخدمي 8 خانات على الأقل مع حروف وأرقام.";
  if (m.includes("already") || m.includes("registered"))
    return "هذا البريد مسجّل مسبقًا. سجّلي الدخول أو استخدمي «نسيت كلمة المرور».";
  if (m.includes("email") && m.includes("invalid"))
    return "البريد الإلكتروني غير صحيح.";
  return "تعذّر إنشاء الحساب. تأكدي من البيانات وأعيدي المحاولة.";
}

function getSafeNextPath() {
  if (
    typeof window ===
    "undefined"
  ) {
    return "";
  }

  const params =
    new URLSearchParams(
      window.location.search
    );

  const next =
    params.get("next");

  if (!next) {
    return "";
  }

  /*
    نسمح فقط بمسار داخلي
    داخل الأكاديمية.
  */
  if (
    !next.startsWith("/") ||
    next.startsWith("//")
  ) {
    return "";
  }

  return next;
}

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [secondName, setSecondName] = useState("");
  const [thirdName, setThirdName] = useState("");
  const [lastName, setLastName] = useState("");

  const fullName = [firstName, secondName, thirdName, lastName]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");

  const [
    email,
    setEmail,
  ] = useState("");

  const [
    phone,
    setPhone,
  ] = useState("");

  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [needsConfirm, setNeedsConfirm] = useState(true);

  const [
    submitted,
    setSubmitted,
  ] = useState(false);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    nextPath,
    setNextPath,
  ] = useState("");

  /*
    إذا دخل الزائر إلى إنشاء العضوية
    من برنامج تدريبي، نحفظ البرنامج
    حتى لا يضيع اختياره.
  */
  useEffect(() => {
    const next =
      getSafeNextPath();

    setNextPath(next);

    if (next) {
      localStorage.setItem(
        "academy_return_to",
        next
      );
    }
  }, []);

  const loginHref =
    nextPath
      ? `/login?next=${encodeURIComponent(
          nextPath
        )}`
      : "/login";

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      if (!supabaseUrl || !supabaseKey) {
        throw new Error("إعدادات الموقع غير مكتملة.");
      }

      if (password.length < 8) {
        throw new Error("كلمة المرور يجب أن تكون 8 خانات على الأقل.");
      }

      if (password !== password2) {
        throw new Error("كلمتا المرور غير متطابقتين.");
      }

      const response = await fetch(`${supabaseUrl}/auth/v1/signup`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          data: {
            full_name: fullName,
            phone: phone.trim(),
          },
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          signupErrorMessage(
            String(result?.error_code || result?.code || ""),
            String(result?.msg || result?.message || "")
          )
        );
      }

      /* بريد مسجّل مسبقًا: Supabase يرجع مستخدمًا بلا هويات */
      if (
        result?.user &&
        Array.isArray(result.user.identities) &&
        result.user.identities.length === 0
      ) {
        throw new Error(
          "هذا البريد مسجّل مسبقًا. سجّلي الدخول أو استخدمي «نسيت كلمة المرور»."
        );
      }

      setNeedsConfirm(!result?.access_token);

      /*
        نؤكد حفظ البرنامج مرة أخرى
        بعد نجاح إرسال الطلب.
      */
      if (nextPath) {
        localStorage.setItem(
          "academy_return_to",
          nextPath
        );
      }

      setSubmitted(true);
    } catch (err) {
      if (
        err instanceof Error
      ) {
        setError(
          err.message
        );
      } else {
        setError(
          "حدث خطأ أثناء إرسال طلب العضوية."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setSubmitted(false);

    setFirstName("");
    setSecondName("");
    setThirdName("");
    setLastName("");

    setEmail("");

    setPhone("");
    setPassword("");
    setPassword2("");

    setError("");
  }

  if (submitted) {
    return (
      <main
        dir="rtl"
        className="aamaq-home flex min-h-screen items-center justify-center bg-[var(--s1)] px-5 text-[var(--ink)]"
      >
        <div className="w-full max-w-xl rounded-3xl border border-[var(--line)] bg-[var(--card)] p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--s2)] text-[var(--accent)]">
            <CheckCircle2
              size={32}
            />
          </div>

          <h1 className="text-2xl font-bold">
            تم إرسال طلب العضوية
          </h1>

          <p className="mt-3 leading-8 text-[var(--mut)]">
            شكرًا لك. تم إنشاء حسابك.
            {needsConfirm &&
              " أرسلنا لك رسالة على بريدك الإلكتروني، افتحيها واضغطي رابط التأكيد أولًا (وراجعي البريد غير الهام)."}
            {" "}
            إذا كانت عضويتك بانتظار موافقة
            الإدارة فسيظهر لك ذلك عند تسجيل
            الدخول، وبعد الموافقة تدخلين
            وتستكملين بياناتك الشخصية.
          </p>

          {nextPath && (
            <div className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-4">
              <p className="font-bold text-[var(--chip-ink)]">
                البرنامج الذي اخترته محفوظ
              </p>

              <p className="mt-2 text-sm leading-7 text-[var(--chip-ink)]">
                بعد اعتماد العضوية وتسجيل
                الدخول سنعيدك إلى البرنامج
                الذي اخترته حتى تكمل
                التسجيل.
              </p>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href={loginHref}
              className="rounded-xl bg-[var(--btn)] px-6 py-3 font-bold text-[var(--btn-ink)] transition hover:opacity-90"
            >
              تسجيل الدخول
            </Link>

            <button
              type="button"
              onClick={
                resetForm
              }
              className="rounded-xl border border-[var(--accent)] px-6 py-3 font-bold text-[var(--accent)]"
            >
              إرسال طلب آخر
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
              ابدأ رحلتك التدريبية معنا
            </h2>

            <p className="mt-5 max-w-xl text-lg leading-8 text-white/75">
              سجّل طلب العضوية الآن، وبعد
              اعتماد الطلب يمكنك استكمال
              بياناتك والدخول إلى الدورات
              التدريبية المتاحة.
            </p>

            {nextPath && (
              <div className="mt-7 max-w-xl rounded-2xl border border-white/20 bg-white/10 p-5">
                <p className="font-bold text-[var(--s3-ink)]">
                  البرنامج الذي اخترته محفوظ
                </p>

                <p className="mt-2 text-sm leading-7 text-white/75">
                  بعد اعتماد عضويتك وتسجيل
                  الدخول لن تحتاج إلى البحث
                  عن البرنامج من جديد.
                </p>
              </div>
            )}
          </div>

          <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm leading-7 text-white/80">
              تسجيل العضوية في هذه المرحلة
              لا يتطلب سوى الاسم والبريد
              الإلكتروني ورقم الجوال.
            </p>
          </div>
        </section>

        {/* نموذج التسجيل */}
        <section className="flex items-center justify-center px-5 py-10 lg:px-12">
          <div className="w-full max-w-xl">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى الرئيسية
            </Link>

            <div className="mb-8">
              <p className="mb-2 text-sm font-bold text-[var(--accent)]">
                طلب عضوية جديدة
              </p>

              <h1 className="text-3xl font-bold lg:text-4xl">
                إنشاء طلب عضوية
              </h1>

              <p className="mt-3 leading-7 text-[var(--mut)]">
                أدخل بيانات التواصل الأساسية،
                وسيتم إرسال الطلب إلى الإدارة
                للمراجعة والاعتماد.
              </p>

              {nextPath && (
                <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--chip)] px-4 py-3 text-sm font-bold leading-6 text-[var(--chip-ink)]">
                  البرنامج الذي اخترته محفوظ
                  وسنرجعك إليه بعد اعتماد
                  العضوية وتسجيل الدخول.
                </div>
              )}
            </div>

            {error && (
              <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-600">
                {error}
              </div>
            )}

            <form
              onSubmit={
                handleSubmit
              }
              method="post"
              className="space-y-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="الاسم الأول" required>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="مثال: منال"
                    name="first_name"
                    autoComplete="given-name"
                    className="input-style"
                    required
                    disabled={loading}
                  />
                </Field>

                <Field label="الاسم الثاني" required>
                  <input
                    type="text"
                    value={secondName}
                    onChange={(e) => setSecondName(e.target.value)}
                    placeholder="اسم الأب"
                    name="second_name"
                    autoComplete="additional-name"
                    className="input-style"
                    required
                    disabled={loading}
                  />
                </Field>

                <Field label="الاسم الثالث" required>
                  <input
                    type="text"
                    value={thirdName}
                    onChange={(e) => setThirdName(e.target.value)}
                    placeholder="اسم الجد"
                    name="third_name"
                    autoComplete="off"
                    className="input-style"
                    required
                    disabled={loading}
                  />
                </Field>

                <Field label="الاسم الأخير (اللقب)" required>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="اللقب / اسم العائلة"
                    name="last_name"
                    autoComplete="family-name"
                    className="input-style"
                    required
                    disabled={loading}
                  />
                </Field>
              </div>

              <Field
                label="البريد الإلكتروني"
                required
              >
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--mut)]"
                  />

                  <input
                    type="email"
                    value={
                      email
                    }
                    onChange={(
                      e
                    ) =>
                      setEmail(
                        e.target.value
                      )
                    }
                    placeholder="name@example.com"
                    className="input-style pr-12"
                    required
                    disabled={
                      loading
                    }
                    dir="ltr"
                    id="register-email"
                    name="email"
                    autoComplete="username"
                    inputMode="email"
                  />
                </div>
              </Field>

              <Field
                label="رقم الجوال"
                required
              >
                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--mut)]"
                  />

                  <input
                    type="tel"
                    value={
                      phone
                    }
                    onChange={(
                      e
                    ) =>
                      setPhone(
                        e.target.value
                      )
                    }
                    placeholder="05xxxxxxxx"
                    className="input-style pr-12"
                    required
                    disabled={
                      loading
                    }
                    dir="ltr"
                    name="phone"
                    autoComplete="tel"
                    inputMode="tel"
                  />
                </div>
              </Field>

              <Field label="كلمة المرور" required>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8 خانات على الأقل"
                  id="register-password"
                  name="new-password"
                  className="input-style"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  disabled={loading}
                  dir="ltr"
                />
              </Field>

              <Field label="تأكيد كلمة المرور" required>
                <input
                  type="password"
                  value={password2}
                  onChange={(e) => setPassword2(e.target.value)}
                  placeholder="أعيدي كتابة كلمة المرور"
                  id="register-password-confirm"
                  name="confirm-password"
                  className="input-style"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  disabled={loading}
                  dir="ltr"
                />
              </Field>

              <div className="rounded-2xl bg-[var(--chip)] p-4 text-sm leading-7 text-[var(--chip-ink)]">
                بعد إنشاء الحساب تُراجع
                الإدارة عضويتك، وقد تُفعَّل
                مباشرة.
              </div>

              <button
                type="submit"
                disabled={
                  loading
                }
                className="w-full rounded-xl bg-[var(--btn)] px-5 py-3.5 font-bold text-[var(--btn-ink)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "جاري إنشاء الحساب..."
                  : "إنشاء الحساب"}
              </button>

              <p className="text-center text-sm text-[var(--mut)]">
                لديك حساب بالفعل؟

                <Link
                  href={
                    loginHref
                  }
                  className="mr-1 font-bold text-[var(--accent)]"
                >
                  تسجيل الدخول
                </Link>
              </p>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold">
        {label}

        {required && (
          <span className="mr-1 text-red-500">
            *
          </span>
        )}
      </span>

      {children}
    </label>
  );
}
