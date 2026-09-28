"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  Globe2,
  GraduationCap,
  Mail,
  Save,
  Settings,
  ShieldCheck,
  Smartphone,
  UserRound,
} from "lucide-react";

export default function SettingsPage() {
  const [academyName, setAcademyName] = useState("أكاديمية المنال");
  const [academySubtitle, setAcademySubtitle] =
    useState("للتدريب والتطوير");
  const [trainerName, setTrainerName] =
    useState("منال النمري");
  const [email, setEmail] =
    useState("manal14000@gmail.com");
  const [phone, setPhone] = useState("");
  const [certificateIssuer, setCertificateIssuer] =
    useState("المعهد التدريبي");
  const [defaultTrainingType, setDefaultTrainingType] =
    useState("عن بُعد مباشر");

  const [emailNotifications, setEmailNotifications] =
    useState(true);
  const [newMembershipNotifications, setNewMembershipNotifications] =
    useState(true);
  const [paymentNotifications, setPaymentNotifications] =
    useState(true);
  const [certificateNotifications, setCertificateNotifications] =
    useState(true);

  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 2500);
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href="/trainer"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight size={16} />
              العودة إلى لوحة المدرب
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              الإعدادات
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              إدارة بيانات الأكاديمية والمدرب والإشعارات
              والإعدادات العامة للمنصة.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white transition hover:bg-[#173e61] sm:w-auto"
          >
            <Save size={18} />
            حفظ الإعدادات
          </button>
        </div>

        {saved && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-[#cfe7d7] bg-[#eaf6ef] px-4 py-4 text-sm font-bold text-[#3d875f]">
            <CheckCircle2 size={19} />
            تم حفظ الإعدادات تجريبيًا بنجاح.
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* المحتوى الرئيسي */}
          <section className="space-y-6">
            {/* بيانات الأكاديمية */}
            <SettingsCard
              icon={<Building2 size={21} />}
              title="بيانات الأكاديمية"
              description="البيانات الأساسية التي تظهر داخل المنصة."
            >
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  label="اسم الأكاديمية"
                  value={academyName}
                  onChange={setAcademyName}
                  placeholder="اسم الأكاديمية"
                />

                <Field
                  label="الوصف المختصر"
                  value={academySubtitle}
                  onChange={setAcademySubtitle}
                  placeholder="للتدريب والتطوير"
                />

                <Field
                  label="اسم المدرب"
                  value={trainerName}
                  onChange={setTrainerName}
                  placeholder="اسم المدرب"
                />

                <Field
                  label="البريد الإلكتروني"
                  value={email}
                  onChange={setEmail}
                  type="email"
                  placeholder="example@email.com"
                />

                <Field
                  label="رقم الجوال"
                  value={phone}
                  onChange={setPhone}
                  placeholder="05xxxxxxxx"
                />

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    نوع التدريب الافتراضي
                  </label>

                  <select
                    value={defaultTrainingType}
                    onChange={(event) =>
                      setDefaultTrainingType(event.target.value)
                    }
                    className="input-style"
                  >
                    <option value="عن بُعد مباشر">
                      عن بُعد مباشر
                    </option>
                    <option value="حضوري مباشر">
                      حضوري مباشر
                    </option>
                    <option value="غير متزامن">
                      غير متزامن
                    </option>
                  </select>
                </div>
              </div>
            </SettingsCard>

            {/* إعدادات الشهادات */}
            <SettingsCard
              icon={<GraduationCap size={21} />}
              title="إعدادات الشهادات"
              description="بيانات الجهة المسؤولة عن إصدار شهادات الدورات."
            >
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  label="جهة إصدار الشهادات"
                  value={certificateIssuer}
                  onChange={setCertificateIssuer}
                  placeholder="اسم المعهد أو الجهة"
                />

                <div className="rounded-xl bg-[#faf8f4] p-4">
                  <p className="text-xs text-[#7c8898]">
                    آلية الشهادات
                  </p>

                  <p className="mt-2 text-sm font-bold leading-7">
                    تصدير بيانات المتدربين للجهة المعتمدة
                    ثم تسجيل رقم وتاريخ الشهادة داخل المنصة.
                  </p>
                </div>
              </div>
            </SettingsCard>

            {/* الإشعارات */}
            <SettingsCard
              icon={<Bell size={21} />}
              title="الإشعارات"
              description="تحديد التنبيهات التي ترغبين باستلامها."
            >
              <div className="space-y-3">
                <ToggleRow
                  title="إشعارات البريد الإلكتروني"
                  description="إرسال التنبيهات المهمة إلى بريد المدرب."
                  checked={emailNotifications}
                  onChange={setEmailNotifications}
                />

                <ToggleRow
                  title="طلبات العضوية الجديدة"
                  description="تنبيه عند وصول طلب عضوية جديد."
                  checked={newMembershipNotifications}
                  onChange={setNewMembershipNotifications}
                />

                <ToggleRow
                  title="المدفوعات"
                  description="تنبيه عند تسجيل أو تحديث عملية سداد."
                  checked={paymentNotifications}
                  onChange={setPaymentNotifications}
                />

                <ToggleRow
                  title="الشهادات"
                  description="تنبيه عند تحديث حالة شهادة أحد المتدربين."
                  checked={certificateNotifications}
                  onChange={setCertificateNotifications}
                />
              </div>
            </SettingsCard>

            {/* إعدادات المنصة */}
            <SettingsCard
              icon={<Settings size={21} />}
              title="إعدادات المنصة"
              description="إعدادات تشغيلية عامة."
            >
              <div className="grid gap-4 md:grid-cols-2">
                <InfoBox
                  icon={<Globe2 size={18} />}
                  label="لغة المنصة"
                  value="العربية"
                />

                <InfoBox
                  icon={<Smartphone size={18} />}
                  label="التصميم"
                  value="متجاوب للجوال والآيباد والكمبيوتر"
                />

                <InfoBox
                  icon={<Mail size={18} />}
                  label="استعادة كلمة المرور"
                  value="من خلال البريد الإلكتروني"
                />

                <InfoBox
                  icon={<ShieldCheck size={18} />}
                  label="إدارة الصلاحيات"
                  value="مدرب / متدرب"
                />
              </div>
            </SettingsCard>
          </section>

          {/* الجانب */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                  <UserRound size={22} />
                </div>

                <div>
                  <p className="text-xs text-[#7c8898]">
                    حساب المدرب
                  </p>

                  <p className="mt-1 font-bold">
                    {trainerName}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <SummaryRow
                  label="البريد"
                  value={email}
                />

                <SummaryRow
                  label="نوع الحساب"
                  value="مدير المنصة"
                />

                <SummaryRow
                  label="الحالة"
                  value="نشط"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                حالة النظام
              </h3>

              <div className="mt-5 space-y-3">
                <SystemStatus
                  title="تسجيل الدخول"
                  status="متصل"
                />

                <SystemStatus
                  title="طلبات العضوية"
                  status="متصل"
                />

                <SystemStatus
                  title="قاعدة البيانات"
                  status="متصل"
                />

                <SystemStatus
                  title="البريد والإشعارات"
                  status="قيد الإعداد"
                  pending
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#eadfcf] bg-[#fffaf2] p-5">
              <h3 className="font-bold">
                ملاحظة
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#6f7d8f]">
                هذه الصفحة حاليًا واجهة إعدادات فقط. في مرحلة
                الربط سنحفظ القيم الفعلية داخل Supabase بدل
                بقائها محلية داخل الصفحة.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function SettingsCard({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>

        <div>
          <h2 className="text-lg font-bold sm:text-xl">
            {title}
          </h2>

          <p className="mt-1 text-sm leading-6 text-[#7c8898]">
            {description}
          </p>
        </div>
      </div>

      {children}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        className="input-style"
      />
    </div>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-[#faf8f4] p-4">
      <div>
        <p className="font-bold">
          {title}
        </p>

        <p className="mt-1 text-xs leading-6 text-[#7c8898]">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          checked ? "bg-[#102f4c]" : "bg-[#d7d3cc]"
        }`}
        aria-pressed={checked}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "right-6" : "right-1"
          }`}
        />
      </button>
    </div>
  );
}

function InfoBox({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-4">
      <div className="flex items-center gap-2 text-xs text-[#7c8898]">
        <span className="text-[#b88739]">
          {icon}
        </span>

        {label}
      </div>

      <p className="mt-2 text-sm font-bold leading-6">
        {value}
      </p>
    </div>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f0ebe3] pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-[#7c8898]">
        {label}
      </span>

      <span className="break-all text-left text-sm font-bold">
        {value}
      </span>
    </div>
  );
}

function SystemStatus({
  title,
  status,
  pending = false,
}: {
  title: string;
  status: string;
  pending?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-[#faf8f4] px-4 py-3">
      <span className="text-sm font-bold">
        {title}
      </span>

      <span
        className={`rounded-full px-3 py-1 text-xs font-bold ${
          pending
            ? "bg-[#fff4df] text-[#ad772c]"
            : "bg-[#eaf6ef] text-[#3d875f]"
        }`}
      >
        {status}
      </span>
    </div>
  );
}
