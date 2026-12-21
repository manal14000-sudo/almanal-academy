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
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  Mail,
} from "lucide-react";

type Profile = {
  id: string;

  role:
    | "admin"
    | "trainee"
    | string
    | null;

  membership_status:
    | "pending"
    | "approved"
    | "rejected"
    | "suspended"
    | string
    | null;

  profile_completed:
    | boolean
    | null;
};

function clearAcademySession() {
  if (
    typeof window ===
    "undefined"
  ) {
    return;
  }

  localStorage.removeItem(
    "academy_access_token"
  );

  localStorage.removeItem(
    "academy_refresh_token"
  );

  localStorage.removeItem(
    "academy_user"
  );

  localStorage.removeItem(
    "academy_remember_me"
  );

  sessionStorage.removeItem(
    "academy_access_token"
  );

  sessionStorage.removeItem(
    "academy_refresh_token"
  );

  sessionStorage.removeItem(
    "academy_user"
  );

  sessionStorage.removeItem(
    "academy_remember_me"
  );
}

function membershipMessage(
  status: string | null
) {
  if (
    status === "pending"
  ) {
    return "عضويتك ما زالت بانتظار موافقة الإدارة.";
  }

  if (
    status === "rejected"
  ) {
    return "تعذر تسجيل الدخول لأن طلب العضوية غير معتمد.";
  }

  if (
    status === "suspended"
  ) {
    return "هذه العضوية موقوفة حاليًا. يرجى التواصل مع إدارة الأكاديمية.";
  }

  return "هذه العضوية غير متاحة للدخول حاليًا.";
}

function getSafeNextPath() {
  if (
    typeof window ===
    "undefined"
  ) {
    return "";
  }

  const searchParams =
    new URLSearchParams(
      window.location.search
    );

  const next =
    searchParams.get(
      "next"
    );

  if (!next) {
    return "";
  }

  /*
    للحماية:
    نقبل فقط مسارًا داخليًا
    يبدأ بـ / ولا يبدأ بـ //
  */
  if (
    !next.startsWith("/") ||
    next.startsWith("//")
  ) {
    return "";
  }

  return next;
}

export default function LoginPage() {
  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [
    rememberMe,
    setRememberMe,
  ] = useState(true);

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
    نقرأ مسار العودة
    القادم من البرنامج المختار.
  */
  useEffect(() => {
    setNextPath(
      getSafeNextPath()
    );
  }, []);

  const registerHref =
    nextPath
      ? `/register?next=${encodeURIComponent(
          nextPath
        )}`
      : "/register";

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (
      !email.trim()
    ) {
      setError(
        "فضلاً اكتبي البريد الإلكتروني."
      );

      return;
    }

    if (!password) {
      setError(
        "فضلاً اكتبي كلمة المرور."
      );

      return;
    }

    const supabaseUrl =
      process.env
        .NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env
        .NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (
      !supabaseUrl ||
      !supabaseKey
    ) {
      setError(
        "إعدادات Supabase غير مكتملة."
      );

      return;
    }

    setLoading(true);

    /*
      نمسح أي جلسة قديمة قبل تسجيل
      الحساب الجديد حتى لا تختلط
      جلسة المدربة مع المتدرب.
    */
    clearAcademySession();

    try {
      /*
        1 ـ تسجيل الدخول في Supabase
      */
      const response =
        await fetch(
          `${supabaseUrl}/auth/v1/token?grant_type=password`,
          {
            method:
              "POST",

            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${supabaseKey}`,

              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                email:
                  email
                    .trim()
                    .toLowerCase(),

                password,
              }),
          }
        );

      const result =
        await response.json();

      if (
        !response.ok
      ) {
        let message =
          "البريد الإلكتروني أو كلمة المرور غير صحيحة.";

        if (
          typeof result?.msg ===
            "string" &&
          result.msg
        ) {
          message =
            result.msg;
        }

        if (
          typeof result?.message ===
            "string" &&
          result.message
        ) {
          message =
            result.message;
        }

        if (
          message ===
          "Invalid login credentials"
        ) {
          message =
            "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
        }

        throw new Error(
          message
        );
      }

      if (
        !result?.access_token
      ) {
        throw new Error(
          "تعذر إنشاء جلسة تسجيل الدخول."
        );
      }

      if (
        !result?.user?.id
      ) {
        throw new Error(
          "تعذر التعرف على المستخدم."
        );
      }

      /*
        2 ـ قراءة نوع الحساب من profiles
        قبل تحديد الصفحة التي سيدخل إليها.
      */
      const profileResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(
            result.user.id
          )}&select=id,role,membership_status,profile_completed&limit=1`,
          {
            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${result.access_token}`,
            },

            cache:
              "no-store",
          }
        );

      if (
        !profileResponse.ok
      ) {
        throw new Error(
          "تعذر قراءة بيانات الحساب."
        );
      }

      const profiles:
        Profile[] =
        await profileResponse.json();

      if (
        !profiles.length
      ) {
        throw new Error(
          "لم يتم العثور على الملف الشخصي لهذا الحساب."
        );
      }

      const profile =
        profiles[0];

      /*
        3 ـ نحدد الوجهة حسب الدور والحالة.
      */
      let destination =
        "/student";

      if (
        profile.role ===
        "admin"
      ) {
        destination =
          "/trainer";
      } else if (
        profile.role ===
        "trainee"
      ) {
        if (
          profile.membership_status !==
          "approved"
        ) {
          throw new Error(
            membershipMessage(
              profile.membership_status
            )
          );
        }

        /*
          إذا لم يكتمل الملف الشخصي
          يجب إكماله أولاً.

          وإذا كان المستخدم قادمًا
          من دورة، نحفظ next حتى
          يعود إليها لاحقًا.
        */
        if (
          profile.profile_completed ===
          false
        ) {
          if (
            nextPath
          ) {
            destination =
              `/profile/complete?next=${encodeURIComponent(
                nextPath
              )}`;
          } else {
            destination =
              "/profile/complete";
          }
        } else {
          /*
            إذا كان الحساب مكتملًا
            وقادمًا من دورة:
            نعيده للدورة مباشرة.
          */
          if (
            nextPath
          ) {
            destination =
              nextPath;
          } else {
            destination =
              "/student";
          }
        }
      } else {
        throw new Error(
          "نوع الحساب غير معروف. يرجى التواصل مع إدارة الأكاديمية."
        );
      }

      /*
        4 ـ بعد التأكد من الحساب
        نحفظ جلسة المستخدم الجديدة.
      */
      const storage =
        rememberMe
          ? localStorage
          : sessionStorage;

      storage.setItem(
        "academy_access_token",
        result.access_token
      );

      if (
        result.refresh_token
      ) {
        storage.setItem(
          "academy_refresh_token",
          result.refresh_token
        );
      }

      if (
        result.user
      ) {
        storage.setItem(
          "academy_user",
          JSON.stringify(
            result.user
          )
        );
      }

      storage.setItem(
        "academy_remember_me",
        rememberMe
          ? "true"
          : "false"
      );

      /*
        نسخة احتياطية لمسار العودة.
        تفيد إذا احتجنا استخدامه
        في صفحة استكمال البيانات.
      */
      if (
        nextPath &&
        profile.role ===
          "trainee"
      ) {
        storage.setItem(
          "academy_return_to",
          nextPath
        );
      } else {
        localStorage.removeItem(
          "academy_return_to"
        );

        sessionStorage.removeItem(
          "academy_return_to"
        );
      }

      /*
        5 ـ التحويل النهائي

        admin
        → /trainer

        trainee بدون next
        → /student

        trainee مع next
        → البرنامج المختار

        trainee ملفه غير مكتمل
        → /profile/complete
      */
      window.location.href =
        destination;
    } catch (err) {
      /*
        إذا حدث أي خطأ بعد محاولة الدخول
        لا نترك جلسة ناقصة أو قديمة.
      */
      clearAcademySession();

      if (
        err instanceof Error
      ) {
        setError(
          err.message
        );
      } else {
        setError(
          "حدث خطأ أثناء تسجيل الدخول."
        );
      }
    } finally {
      setLoading(false);
    }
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
              مرحبًا بعودتك
            </h2>

            <p className="mt-5 max-w-xl text-lg leading-8 text-white/75">
              سجّل الدخول للوصول إلى
              الدورات التدريبية والملفات
              والمحتوى المتاح في حسابك.
            </p>

            {nextPath && (
              <div className="mt-7 max-w-xl rounded-2xl border border-white/20 bg-white/10 p-5">
                <p className="font-bold text-[var(--s3-ink)]">
                  اختيارك محفوظ
                </p>

                <p className="mt-2 text-sm leading-7 text-white/75">
                  بعد تسجيل الدخول سنعيدك
                  تلقائيًا إلى البرنامج الذي
                  اخترته لإكمال التسجيل.
                </p>
              </div>
            )}
          </div>

          <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm leading-7 text-white/80">
              يمكنك تفعيل خيار تذكرني على هذا
              الجهاز للبقاء مسجلًا في المرات
              القادمة.
            </p>
          </div>
        </section>

        {/* تسجيل الدخول */}
        <section className="flex items-center justify-center px-4 py-8 sm:px-6 md:px-10 lg:px-12">
          <div className="w-full max-w-xl">
            <Link
              href="/"
              className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] sm:mb-8"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى الرئيسية
            </Link>

            <div className="mb-7 sm:mb-8">
              <p className="mb-2 text-sm font-bold text-[var(--accent)]">
                تسجيل الدخول
              </p>

              <h1 className="text-3xl font-bold sm:text-4xl">
                الدخول إلى الحساب
              </h1>

              <p className="mt-3 leading-7 text-[var(--mut)]">
                أدخل البريد الإلكتروني وكلمة
                المرور للدخول إلى الأكاديمية.
              </p>

              {nextPath && (
                <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--chip)] px-4 py-3 text-sm font-bold leading-6 text-[var(--chip-ink)]">
                  بعد تسجيل الدخول ستعود مباشرة
                  إلى البرنامج الذي اخترته.
                </div>
              )}
            </div>

            {error && (
              <div className="mb-5 rounded-2xl border border-[#f1cccc] bg-[#fff1f1] p-4 text-sm font-bold leading-6 text-[#b94a4a]">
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
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--mut)]"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={(
                      event
                    ) =>
                      setEmail(
                        event.target
                          .value
                      )
                    }
                    placeholder="name@example.com"
                    className="input-style pr-12"
                    disabled={
                      loading
                    }
                    required
                    dir="ltr"
                    id="login-email"
                    name="email"
                    autoComplete="username"
                    inputMode="email"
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
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--mut)]"
                  />

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={
                      password
                    }
                    onChange={(
                      event
                    ) =>
                      setPassword(
                        event.target
                          .value
                      )
                    }
                    placeholder="أدخل كلمة المرور"
                    className="input-style px-12"
                    disabled={
                      loading
                    }
                    required
                    id="login-password"
                    name="password"
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (
                          current
                        ) =>
                          !current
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
                      <EyeOff
                        size={18}
                      />
                    ) : (
                      <Eye
                        size={18}
                      />
                    )}
                  </button>
                </div>
              </div>

              {/* تذكرني + نسيت كلمة المرور */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-bold text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={
                      rememberMe
                    }
                    onChange={(
                      event
                    ) =>
                      setRememberMe(
                        event.target
                          .checked
                      )
                    }
                    className="h-5 w-5 cursor-pointer accent-[#2a6670]"
                  />

                  تذكرني على هذا الجهاز
                </label>

                <Link
                  href="/forgot-password"
                  className="text-sm font-bold text-[var(--accent)]"
                >
                  نسيت كلمة المرور؟
                </Link>
              </div>

              {/* الدخول */}
              <button
                type="submit"
                disabled={
                  loading
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--btn)] px-5 py-3.5 font-bold text-[var(--btn-ink)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogIn
                  size={18}
                />

                {loading
                  ? "جاري تسجيل الدخول..."
                  : "تسجيل الدخول"}
              </button>

              <p className="text-center text-sm text-[var(--mut)]">
                ليس لديك عضوية؟

                <Link
                  href={
                    registerHref
                  }
                  className="mr-1 font-bold text-[var(--accent)]"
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
