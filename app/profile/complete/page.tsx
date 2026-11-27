"use client";

import {
  MarketingConsentCheckbox,
  saveMarketingConsent,
} from "@/components/MarketingConsent";

import Link from "next/link";
import { NATIONALITIES } from "@/lib/nationalities";
import { splitName } from "@/lib/manar-export";
import {
  FormEvent,
  useEffect,
  useState,
} from "react";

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

type Gender =
  | "male"
  | "female";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  national_id: string | null;
  birth_date: string | null;
  gender: Gender | null;
  qualification: string | null;
  nationality?: string | null;
  first_name?: string | null;
  second_name?: string | null;
  third_name?: string | null;
  last_name?: string | null;
  employer: string | null;
  role: string | null;
  membership_status: string | null;
  profile_completed: boolean | null;
};

const qualificationOptions = [
  {
    value: "primary",
    label: "ابتدائي",
  },
  {
    value: "middle",
    label: "متوسط",
  },
  {
    value: "secondary",
    label: "ثانوي",
  },
  {
    value: "diploma",
    label: "دبلوم",
  },
  {
    value: "bachelor",
    label: "بكالوريوس",
  },
  {
    value: "master",
    label: "ماجستير",
  },
  {
    value: "phd",
    label: "دكتوراه",
  },
];

function getAccessToken() {
  if (
    typeof window ===
    "undefined"
  ) {
    return null;
  }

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

function isSafeInternalPath(
  value: string | null
) {
  if (!value) {
    return false;
  }

  return (
    value.startsWith("/") &&
    !value.startsWith("//")
  );
}

function getReturnPath() {
  if (
    typeof window ===
    "undefined"
  ) {
    return "";
  }

  /*
    الأولوية لمسار next الموجود
    في الرابط نفسه.
  */
  const params =
    new URLSearchParams(
      window.location.search
    );

  const next =
    params.get("next");

  if (
    isSafeInternalPath(
      next
    )
  ) {
    return next || "";
  }

  /*
    إذا لم يوجد next نقرأ النسخة
    المحفوظة من مرحلة طلب العضوية
    أو تسجيل الدخول.
  */
  const saved =
    localStorage.getItem(
      "academy_return_to"
    ) ||
    sessionStorage.getItem(
      "academy_return_to"
    );

  if (
    isSafeInternalPath(
      saved
    )
  ) {
    return saved || "";
  }

  return "";
}

function clearReturnPath() {
  if (
    typeof window ===
    "undefined"
  ) {
    return;
  }

  localStorage.removeItem(
    "academy_return_to"
  );

  sessionStorage.removeItem(
    "academy_return_to"
  );
}

function getLoginPath(
  returnPath: string
) {
  if (!returnPath) {
    return "/login";
  }

  return `/login?next=${encodeURIComponent(
    returnPath
  )}`;
}

export default function CompleteProfilePage() {
  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  const [
    returnPath,
    setReturnPath,
  ] = useState("");

  const [
    fullName,
    setFullName,
  ] = useState("");

  const [
    nationalId,
    setNationalId,
  ] = useState("");

  const [
    phone,
    setPhone,
  ] = useState("");

  const [
    email,
    setEmail,
  ] = useState("");

  const [
    birthDate,
    setBirthDate,
  ] = useState("");

  const [nationality, setNationality] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [secondName, setSecondName] = useState("");
  const [thirdName, setThirdName] = useState("");
  const [lastName, setLastName] = useState("");


  const [
    gender,
    setGender,
  ] = useState<Gender>(
    "female"
  );

  const [
    qualification,
    setQualification,
  ] = useState("");

  const [
    employer,
    setEmployer,
  ] = useState("");

  useEffect(() => {
    const path =
      getReturnPath();

    setReturnPath(path);

    /*
      نعيد حفظه كنسخة احتياطية
      حتى يبقى موجودًا أثناء
      استكمال البيانات.
    */
    if (path) {
      localStorage.setItem(
        "academy_return_to",
        path
      );
    }

    loadProfile(path);
  }, []);

  async function loadProfile(
    savedReturnPath: string
  ) {
    setLoading(true);
    setError("");

    const supabaseUrl =
      process.env
        .NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env
        .NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken =
      getAccessToken();

    if (
      !supabaseUrl ||
      !supabaseKey
    ) {
      setError(
        "إعدادات Supabase غير مكتملة."
      );

      setLoading(false);

      return;
    }

    if (!accessToken) {
      window.location.href =
        getLoginPath(
          savedReturnPath
        );

      return;
    }

    try {
      /*
        معرفة المستخدم الحالي
      */
      const userResponse =
        await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,
            },

            cache:
              "no-store",
          }
        );

      if (
        userResponse.status ===
        401
      ) {
        clearSession();

        window.location.href =
          getLoginPath(
            savedReturnPath
          );

        return;
      }

      if (
        !userResponse.ok
      ) {
        throw new Error(
          "تعذر التحقق من حساب المستخدم."
        );
      }

      const user =
        await userResponse.json();

      if (!user?.id) {
        throw new Error(
          "تعذر العثور على بيانات الحساب."
        );
      }

      /*
        قراءة الملف الشخصي
      */
      const profileResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(
            user.id
          )}&select=id,full_name,email,phone,national_id,birth_date,gender,nationality,first_name,second_name,third_name,last_name,qualification,employer,role,membership_status,profile_completed&limit=1`,
          {
            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,
            },

            cache:
              "no-store",
          }
        );

      if (
        !profileResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل الملف الشخصي."
        );
      }

      const profiles:
        Profile[] =
        await profileResponse.json();

      if (
        !profiles.length
      ) {
        throw new Error(
          "لم يتم العثور على الملف الشخصي."
        );
      }

      const profile =
        profiles[0];

      /*
        حماية الصفحة
      */
      if (
        profile.role ===
        "admin"
      ) {
        window.location.href =
          "/trainer";

        return;
      }

      if (
        profile.membership_status ===
        "pending"
      ) {
        setError(
          "عضويتك ما زالت بانتظار موافقة الإدارة."
        );

        return;
      }

      if (
        profile.membership_status ===
        "rejected"
      ) {
        setError(
          "تعذر استكمال الحساب لأن العضوية غير معتمدة."
        );

        return;
      }

      if (
        profile.membership_status ===
        "suspended"
      ) {
        setError(
          "هذه العضوية موقوفة حاليًا."
        );

        return;
      }

      if (
        profile.membership_status !==
        "approved"
      ) {
        setError(
          "تعذر التحقق من حالة العضوية."
        );

        return;
      }

      /*
        إذا كانت البيانات مكتملة بالفعل:
        نعيد المستخدم للبرنامج المختار
        إن وجد، وإلا لوحة المتدرب.
      */
      if (
        profile.profile_completed
      ) {
        const destination =
          savedReturnPath ||
          "/student";

        clearReturnPath();

        window.location.href =
          destination;

        return;
      }

      setFullName(
        profile.full_name ||
          ""
      );

      setNationalId(
        profile.national_id ||
          ""
      );

      setPhone(
        profile.phone ||
          ""
      );

      setEmail(
        profile.email ||
          user.email ||
          ""
      );

      setBirthDate(
        profile.birth_date ||
          ""
      );

      setGender(
        profile.gender ||
          "female"
      );

      setNationality(profile.nationality || "");

      if (profile.first_name || profile.last_name) {
        setFirstName(profile.first_name || "");
        setSecondName(profile.second_name || "");
        setThirdName(profile.third_name || "");
        setLastName(profile.last_name || "");
      } else {
        const [f, s, th, l] = splitName(profile.full_name);

        setFirstName(f);
        setSecondName(s);
        setThirdName(th);
        setLastName(l);
      }

      setQualification(
        profile.qualification ||
          ""
      );

      setEmployer(
        profile.employer ||
          ""
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل البيانات."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !firstName.trim() ||
      !secondName.trim() ||
      !thirdName.trim() ||
      !lastName.trim()
    ) {
      setError(
        "فضلاً أدخل الاسم الأول والثاني والثالث والأخير (اللقب)."
      );

      return;
    }

    if (
      !nationalId.trim()
    ) {
      setError(
        "فضلاً أدخل رقم الهوية / السجل المدني."
      );

      return;
    }

    if (
      !phone.trim()
    ) {
      setError(
        "فضلاً أدخل رقم الجوال."
      );

      return;
    }

    if (!birthDate) {
      setError(
        "فضلاً اختر تاريخ الميلاد."
      );

      return;
    }

    if (!gender) {
      setError(
        "فضلاً اختر النوع."
      );

      return;
    }

    if (!nationality) {
      setError("فضلاً اختر الجنسية.");

      return;
    }

    if (
      !qualification
    ) {
      setError(
        "فضلاً اختر المؤهل العلمي."
      );

      return;
    }

    const supabaseUrl =
      process.env
        .NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env
        .NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken =
      getAccessToken();

    if (
      !supabaseUrl ||
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "انتهت جلسة الدخول. فضلاً سجل الدخول مرة أخرى."
      );

      return;
    }

    setSaving(true);

    try {
      /*
        نستخدم RPC آمنة بدل تعديل
        profiles مباشرة من المتصفح.
      */
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/rpc/complete_my_profile`,
          {
            method:
              "POST",

            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,

              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                p_full_name: [
                  firstName,
                  secondName,
                  thirdName,
                  lastName,
                ]
                  .map((x) => x.trim())
                  .filter(Boolean)
                  .join(" "),

                p_national_id:
                  nationalId.trim(),

                p_phone:
                  phone.trim(),

                p_birth_date:
                  birthDate,

                p_gender:
                  gender,

                p_qualification:
                  qualification,

                p_employer:
                  employer.trim() ||
                  null,
              }),
          }
        );

      if (
        response.status ===
        401
      ) {
        clearSession();

        window.location.href =
          getLoginPath(
            returnPath
          );

        return;
      }

      if (
        !response.ok
      ) {
        const result =
          await response
            .json()
            .catch(
              () =>
                null
            );

        let message =
          result?.message ||
          "تعذر حفظ البيانات.";

        if (
          message.includes(
            "رقم الهوية"
          )
        ) {
          message =
            "رقم الهوية مسجل مسبقًا في حساب آخر.";
        }

        throw new Error(
          message
        );
      }

      /* حفظ أجزاء الاسم منفصلة (للملف المرفوع على منار) */
      await fetch(
        `${supabaseUrl}/rest/v1/rpc/set_my_name_parts`,
        {
          method: "POST",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            p_first: firstName.trim(),
            p_second: secondName.trim(),
            p_third: thirdName.trim(),
            p_last: lastName.trim(),
          }),
        }
      ).catch(() => null);

      /* حفظ الجنسية (مطلوبة في ملف المعهد) */
      await fetch(
        `${supabaseUrl}/rest/v1/rpc/set_my_nationality`,
        {
          method: "POST",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            p_nationality: nationality,
          }),
        }
      ).catch(() => null);

      /* حفظ قرار استقبال العروض */
      await saveMarketingConsent(marketingConsent).catch(() => null);

      /*
        نتأكد بعد الحفظ أن البيانات
        تغيرت فعلاً في قاعدة البيانات.
      */
      const verifyResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/profiles?select=full_name,phone,national_id,birth_date,gender,qualification,employer,membership_status,profile_completed&limit=1`,
          {
            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${accessToken}`,
            },

            cache:
              "no-store",
          }
        );

      if (
        !verifyResponse.ok
      ) {
        throw new Error(
          "تم إرسال البيانات، لكن تعذر التحقق من اكتمال الملف."
        );
      }

      const verifyData:
        Profile[] =
        await verifyResponse.json();

      const savedProfile =
        verifyData[0];

      if (
        !savedProfile ||
        savedProfile
          .profile_completed !==
          true
      ) {
        throw new Error(
          "لم يتم تأكيد حفظ البيانات. يرجى المحاولة مرة أخرى."
        );
      }

      if (
        savedProfile
          .membership_status !==
        "approved"
      ) {
        throw new Error(
          "تم حفظ البيانات ولكن العضوية غير معتمدة حاليًا."
        );
      }

      const destination =
        returnPath ||
        getReturnPath() ||
        "/student";

      if (
        destination !==
        "/student"
      ) {
        setSuccess(
          "تم حفظ بياناتك واستكمال الملف بنجاح. سيتم إعادتك إلى البرنامج الذي اخترته."
        );
      } else {
        setSuccess(
          "تم حفظ بياناتك واستكمال الملف بنجاح."
        );
      }

      /*
        نحذف مسار العودة بعد
        استخدامه حتى لا يؤثر على
        تسجيلات مستقبلية.
      */
      clearReturnPath();

      setTimeout(() => {
        window.location.href =
          destination;
      }, 700);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حفظ البيانات."
      );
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
            <ArrowRight
              size={16}
            />

            العودة إلى الرئيسية
          </Link>

          <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
            استكمال البيانات الشخصية
          </h1>

          <p className="mt-3 leading-7 text-[#758397]">
            بعد اعتماد العضوية، يرجى استكمال
            البيانات المطلوبة لإتمام ملفك
            التدريبي والتسجيل في الدورات.
          </p>

          {returnPath && (
            <div className="mt-5 rounded-2xl border border-[#ead8b9] bg-[#fff8ed] p-4">
              <p className="font-bold text-[#9d6d2a]">
                البرنامج الذي اخترته محفوظ
              </p>

              <p className="mt-2 text-sm leading-7 text-[#80683e]">
                بعد حفظ بياناتك سنعيدك
                تلقائيًا إلى البرنامج الذي
                اخترته لإكمال التسجيل.
              </p>
            </div>
          )}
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
          onSubmit={
            handleSubmit
          }
          className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 lg:p-8"
        >
          <div className="mb-8 rounded-2xl bg-[#fff8ed] p-5">
            <h2 className="font-bold text-[#9d6d2a]">
              بيانات الحساب
            </h2>

            <p className="mt-2 text-sm leading-7 text-[#80683e]">
              استكمل البيانات التالية مرة
              واحدة، وستُحفظ في ملفك التدريبي
              بالأكاديمية.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="grid gap-4 sm:grid-cols-2 md:col-span-2">
              <Field label="الاسم الأول" required>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="input-style"
                  required
                />
              </Field>

              <Field label="الاسم الثاني" required>
                <input
                  type="text"
                  value={secondName}
                  onChange={(e) => setSecondName(e.target.value)}
                  className="input-style"
                  required
                />
              </Field>

              <Field label="الاسم الثالث" required>
                <input
                  type="text"
                  value={thirdName}
                  onChange={(e) => setThirdName(e.target.value)}
                  className="input-style"
                  required
                />
              </Field>

              <Field label="الاسم الأخير (اللقب)" required>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="input-style"
                  required
                />
              </Field>
            </div>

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
                  value={
                    nationalId
                  }
                  onChange={(
                    event
                  ) =>
                    setNationalId(
                      event.target
                        .value
                    )
                  }
                  placeholder="أدخل رقم الهوية"
                  className="input-style pr-12"
                  required
                  inputMode="numeric"
                  dir="ltr"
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
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <input
                  type="tel"
                  value={
                    phone
                  }
                  onChange={(
                    event
                  ) =>
                    setPhone(
                      event.target
                        .value
                    )
                  }
                  placeholder="05xxxxxxxx"
                  className="input-style pr-12"
                  required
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
                  value={
                    email
                  }
                  className="input-style pr-12 opacity-70"
                  readOnly
                  dir="ltr"
                />
              </div>
            </Field>

            <Field
              label="تاريخ الميلاد"
              required
            >
              <div className="relative">
                <CalendarDays
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <input
                  type="date"
                  value={
                    birthDate
                  }
                  onChange={(
                    event
                  ) =>
                    setBirthDate(
                      event.target
                        .value
                    )
                  }
                  className="input-style pr-12"
                  required
                />
              </div>
            </Field>

            <Field label="الجنسية" required>
              <select
                value={nationality}
                onChange={(event) =>
                  setNationality(event.target.value)
                }
                className="input-style"
                required
              >
                <option value="">اختر الجنسية</option>

                {NATIONALITIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="المؤهل العلمي"
              required
            >
              <div className="relative">
                <GraduationCap
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <select
                  value={
                    qualification
                  }
                  onChange={(
                    event
                  ) =>
                    setQualification(
                      event.target
                        .value
                    )
                  }
                  className="input-style pr-12"
                  required
                >
                  <option value="">
                    اختر المؤهل العلمي
                  </option>

                  {qualificationOptions.map(
                    (
                      option
                    ) => (
                      <option
                        key={
                          option.value
                        }
                        value={
                          option.value
                        }
                      >
                        {
                          option.label
                        }
                      </option>
                    )
                  )}
                </select>
              </div>
            </Field>

            <div className="md:col-span-2">
              <Field
                label="النوع"
                required
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      setGender(
                        "female"
                      )
                    }
                    className={`rounded-2xl border p-5 text-right transition ${
                      gender ===
                      "female"
                        ? "border-[#b88739] bg-[#fff8ed]"
                        : "border-[#e7ded0] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <UsersRound
                        size={20}
                      />

                      <span className="font-bold">
                        أنثى
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setGender(
                        "male"
                      )
                    }
                    className={`rounded-2xl border p-5 text-right transition ${
                      gender ===
                      "male"
                        ? "border-[#b88739] bg-[#fff8ed]"
                        : "border-[#e7ded0] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <UsersRound
                        size={20}
                      />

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
                    value={
                      employer
                    }
                    onChange={(
                      event
                    ) =>
                      setEmployer(
                        event.target
                          .value
                      )
                    }
                    placeholder="اختياري"
                    className="input-style pr-12"
                  />
                </div>
              </Field>
            </div>
          </div>

          <div className="mt-8">
            <MarketingConsentCheckbox
              checked={marketingConsent}
              onChange={setMarketingConsent}
            />
          </div>

          <div className="mt-8 border-t border-[#eee7dc] pt-6">
            <button
              type="submit"
              disabled={
                saving
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3.5 font-bold text-white transition hover:bg-[#173e61] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Save
                  size={18}
                />
              )}

              {saving
                ? "جاري حفظ البيانات..."
                : returnPath
                  ? "حفظ ومتابعة التسجيل في البرنامج"
                  : "حفظ والدخول إلى حسابي"}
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
  children:
    React.ReactNode;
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
