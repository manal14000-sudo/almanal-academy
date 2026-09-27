"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  GraduationCap,
  IdCard,
  Mail,
  Phone,
  Save,
  UserRound,
  UsersRound,
} from "lucide-react";

export default function CompleteProfilePage() {
  const [gender, setGender] = useState<"male" | "female">("female");

  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] text-[#102f4c]">
      <div className="mx-auto max-w-4xl px-5 py-10 lg:px-10">
        <div className="mb-8">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight size={16} />
            العودة إلى الرئيسية
          </Link>

          <h1 className="text-3xl font-bold lg:text-4xl">
            استكمال البيانات الشخصية
          </h1>

          <p className="mt-3 leading-7 text-[#758397]">
            بعد اعتماد العضوية، يرجى استكمال البيانات المطلوبة لإتمام الملف
            التدريبي والتسجيل في الدورات.
          </p>
        </div>

        <div className="rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm lg:p-8">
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
                  placeholder="اكتب الاسم الرباعي"
                  className="input-style pr-12"
                />
              </div>
            </Field>

            <Field label="رقم الهوية / السجل المدني" required>
              <div className="relative">
                <IdCard
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <input
                  type="text"
                  placeholder="أدخل رقم الهوية"
                  className="input-style pr-12"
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
                  defaultValue="05xxxxxxxx"
                  className="input-style pr-12"
                  readOnly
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
                  defaultValue="name@example.com"
                  className="input-style pr-12"
                  readOnly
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
                  className="input-style pr-12"
                />
              </div>
            </Field>

            <Field label="المؤهل العلمي" required>
              <div className="relative">
                <GraduationCap
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                />

                <select className="input-style pr-12">
                  <option value="">اختاري المؤهل العلمي</option>
                  <option>ابتدائي</option>
                  <option>متوسط</option>
                  <option>ثانوي</option>
                  <option>دبلوم</option>
                  <option>بكالوريوس</option>
                  <option>ماجستير</option>
                  <option>دكتوراه</option>
                </select>
              </div>
            </Field>

            <div className="md:col-span-2">
              <Field label="النوع" required>
                <div className="grid gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setGender("female")}
                    className={`rounded-2xl border p-5 text-right transition ${
                      gender === "female"
                        ? "border-[#b88739] bg-[#fff8ed]"
                        : "border-[#e7ded0] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <UsersRound size={20} />
                      <span className="font-bold">أنثى</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGender("male")}
                    className={`rounded-2xl border p-5 text-right transition ${
                      gender === "male"
                        ? "border-[#b88739] bg-[#fff8ed]"
                        : "border-[#e7ded0] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <UsersRound size={20} />
                      <span className="font-bold">ذكر</span>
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
                    placeholder="اختياري"
                    className="input-style pr-12"
                  />
                </div>
              </Field>
            </div>
          </div>

          <div className="mt-8 border-t border-[#eee7dc] pt-6">
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3.5 font-bold text-white transition hover:bg-[#173e61]"
            >
              <Save size={18} />
              حفظ واستكمال الدخول للمنصة
            </button>
          </div>
        </div>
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