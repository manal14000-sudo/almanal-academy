"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  IdCard,
  Loader2,
  Mail,
  Phone,
  Save,
  UserRound,
  UsersRound,
} from "lucide-react";

type Gender = "male" | "female";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  national_id: string | null;
  birth_date: string | null;
  gender: Gender | null;
  qualification: string | null;
  employer: string | null;
  role: "admin" | "trainee";
  membership_status:
    | "pending"
    | "approved"
    | "rejected"
    | "suspended";
  profile_completed: boolean;
};

const qualificationOptions = [
  { value: "primary", label: "ابتدائي" },
  { value: "middle", label: "متوسط" },
  { value: "secondary", label: "ثانوي" },
  { value: "diploma", label: "دبلوم" },
  { value: "bachelor", label: "بكالوريوس" },
  { value: "master", label: "ماجستير" },
  { value: "phd", label: "دكتوراه" },
];

export default function CompleteProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [profileId, setProfileId] = useState("");

  const [fullName, setFullName] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<Gender>("female");
  const [qualification, setQualification] = useState("");
  const [employer, setEmployer] = useState("");

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      setError("");

      try {
        const supabaseUrl =
          process.env.NEXT_PUBLIC_SUPABASE_URL;

        const supabaseKey =
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        const accessToken = getAccessToken();

        if (!supabaseUrl || !supabaseKey) {
          throw new Error(
            "إعدادات Supabase غير مكتملة."
          );
        }

        if (!accessToken) {
          window.location.href = "/login";
          return;
        }

        const userResponse = await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
            method: "GET",
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (userResponse.status === 401) {
          clearSession();
          window.location.href = "/login";
          return;
        }

        if (!userResponse.ok) {
          throw new Error(
            "تعذر التحقق من حساب المستخدم."
          );
        }

        const user = await userResponse.json();

        if (!user?.id) {
          throw new Error(
            "تعذر العثور على بيانات الحساب."
          );
        }

        const profileResponse = await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=eq.${user.id}&select=*`,
          {
            method: "GET",
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            cache: "no-store",
          }
        );

        if (!profileResponse.ok) {
          const result = await profileResponse.json();

          throw new Error(
            result?.message ||
              "تعذر تحميل الملف الشخصي."
          );
        }

        const data =
          (await profileResponse.json()) as Profile[];

        if (!data.length) {
          throw new Error(
            "لم يتم العثور على الملف الشخصي."
          );
        }

        const profile = data[0];

        setProfileId(profile.id);
        setFullName(profile.full_name ?? "");
        setNationalId(profile.national_id ?? "");
        setPhone(profile.phone ?? "");
        setEmail(profile.email ?? user.email ?? "");
        setBirthDate(profile.birth_date ?? "");
        setGender(profile.gender ?? "female");
        setQualification(profile.qualification ?? "");
        setEmployer(profile.employer ?? "");
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError(
            "حدث خطأ أثناء تحميل البيانات."
          );
        }
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!fullName.trim()) {
      setError("فضلاً أدخلي الاسم الرباعي.");
      return;
    }

    if (!nationalId.trim()) {
      setError("فضلاً أدخلي رقم الهوية.");
      return;
    }

    if (!birthDate) {
      setError("فضلاً اختاري تاريخ الميلاد.");
      return;
    }

    if (!qualification) {
      setError("فضلاً اختاري المؤهل العلمي.");
      return;
    }

    if (!profileId) {
      setError("تعذر تحديد الملف الشخصي.");
      return;
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken = getAccessToken();

    if (
      !supabaseUrl ||
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "انتهت جلسة الدخول. فضلاً سجلي الدخول مرة أخرى."
      );
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/profiles?id=eq.${profileId}`,
        {
          method: "PATCH",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
          body: JSON.stringify({
            full_name: fullName.trim(),
            national_id: nationalId.trim(),
            phone: phone.trim() || null,
            birth_date: birthDate,
            gender,
            qualification,
            employer: employer.trim() || null,
            profile_completed: true,
          }),
        }
      );

      if (response.status === 401) {
        clearSession();
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        const result = await response.json();

        let message =
          result?.message ||
          "تعذر حفظ البيانات.";

        if (
          typeof result?.message === "string" &&
          result.message.includes("profiles_national_id_unique")
        ) {
          message =
            "رقم الهوية مسجل مسبقًا في حساب آخر.";
        }

        throw new Error(message);
      }

      setSuccess(
        "تم حفظ بياناتك واستكمال الملف بنجاح."
      );

      setTimeout(() => {
        window.location.href = "/trainer";
      }, 1200);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "حدث خطأ أثناء حفظ البيانات."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f8f5ef] px-4 text-[#102f4c]"
      >
        <div className="text-center">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold text-[#758397]">
            جاري تحميل بيانات الحساب...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-5 sm:py-10 lg:px-10">
        <div className="mb-8">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight size={16} />
            العودة إلى الرئيسية
          </Link>

          <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
            استكمال البيانات الشخصية
          </h1>

          <p className="mt-3 leading-7 text-[#758397]">
            بعد اعتماد العضوية، يرجى استكمال البيانات المطلوبة لإتمام الملف
            التدريبي والتسجيل في الدورات.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-[#f1cccc] bg-[#fff1f1] p-4 text-sm font-bold leading-7 text-[#b94a4a]">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#cde9d8] bg-[#edf8f1] p-4 text-sm font-bold leading-7 text-[#3d875f]">
            <CheckCircle2
              size={20}
              className="mt-1 shrink-0"
            />
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 lg:p-8"
        >
          <div className="mb-8 rounded-2xl bg-[#fff8ed] p-5">
            <h2 className="font-bold text-[#9d6d2a]">
              بيانات الحساب
            </h2>

            <p className="mt-2 text-sm leading-7 text-[#80683e]">
              البريد الإلكتروني ورقم الجوال مسجلان مسبقًا من طلب العضوية.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Field label="الاسم الرباعي" required>
              <div className="relative">
                <UserRound
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <input
                  type="text"
                  value={fullName}
                  onChange={(event) =>
                    setFullName(event.target.value)
                  }
                  placeholder="اكتب الاسم الرباعي"
                  className="input-style pr-12"
                  required
                />
              </div>
            </Field>

            <Field
              label="رقم الهوية / السجل المدني"
              required
            >
              <div className="relative">
                <IdCard
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <input
                  type="text"
                  value={nationalId}
                  onChange={(event) =>
                    setNationalId(event.target.value)
                  }
                  placeholder="أدخل رقم الهوية"
                  className="input-style pr-12"
                  required
                  inputMode="numeric"
                />
              </div>
            </Field>

            <Field label="رقم الجوال">
              <div className="relative">
                <Phone
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <input
                  type="tel"
                  value={phone}
                  className="input-style pr-12"
                  readOnly
                  dir="ltr"
                />
              </div>
            </Field>

            <Field label="البريد الإلكتروني">
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <input
                  type="email"
                  value={email}
                  className="input-style pr-12"
                  readOnly
                  dir="ltr"
                />
              </div>
            </Field>

            <Field label="تاريخ الميلاد" required>
              <div className="relative">
                <CalendarDays
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <input
                  type="date"
                  value={birthDate}
                  onChange={(event) =>
                    setBirthDate(event.target.value)
                  }
                  className="input-style pr-12"
                  required
                />
              </div>
            </Field>

            <Field label="المؤهل العلمي" required>
              <div className="relative">
                <GraduationCap
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <select
                  value={qualification}
                  onChange={(event) =>
                    setQualification(
                      event.target.value
                    )
                  }
                  className="input-style pr-12"
                  required
                >
                  <option value="">
                    اختاري المؤهل العلمي
                  </option>

                  {qualificationOptions.map(
                    (option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    )
                  )}
                </select>
              </div>
            </Field>

            <div className="md:col-span-2">
              <Field label="النوع" required>
                <div className="grid gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      setGender("female")
                    }
                    className={`rounded-2xl border p-5 text-right transition ${
                      gender === "female"
                        ? "border-[#b88739] bg-[#fff8ed]"
                        : "border-[#e7ded0] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <UsersRound size={20} />
                      <span className="font-bold">
                        أنثى
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setGender("male")
                    }
                    className={`rounded-2xl border p-5 text-right transition ${
                      gender === "male"
                        ? "border-[#b88739] bg-[#fff8ed]"
                        : "border-[#e7ded0] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <UsersRound size={20} />
                      <span className="font-bold">
                        ذكر
                      </span>
                    </div>
                  </button>
                </div>
              </Field>
            </div>

            <div className="md:col-span-2">
              <Field label="جهة العمل">
                <div className="relative">
                  <BriefcaseBusiness
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                  />

                  <input
                    type="text"
                    value={employer}
                    onChange={(event) =>
                      setEmployer(event.target.value)
                    }
                    placeholder="اختياري"
                    className="input-style pr-12"
                  />
                </div>
              </Field>
            </div>
          </div>

          <div className="mt-8 border-t border-[#eee7dc] pt-6">
            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3.5 font-bold text-white transition hover:bg-[#173e61] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Save size={18} />
              )}

              {saving
                ? "جاري حفظ البيانات..."
                : "حفظ واستكمال الدخول للمنصة"}
            </button>
          </div>
        </form>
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

function getAccessToken() {
  return (
    localStorage.getItem(
      "academy_access_token"
    ) ||
    sessionStorage.getItem(
      "academy_access_token"
    )
  );
}

function clearSession() {
  localStorage.removeItem(
    "academy_access_token"
  );
  localStorage.removeItem(
    "academy_refresh_token"
  );
  localStorage.removeItem(
    "academy_user"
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
}
