"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Banknote,
  Building2,
  CheckCircle2,
  Clipboard,
  Copy,
  CreditCard,
  Loader2,
  Mail,
  MessageCircle,
  QrCode,
  Save,
  Settings,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

type AcademySettingsRow = {
  id: string;
  academy_name: string | null;
  whatsapp_number: string | null;
  contact_email: string | null;
  bank_account_id: string | null;
  payment_instructions: string | null;
};

type BankAccountRow = {
  id: string;
  account_name: string;
  bank_name: string;
  beneficiary_name: string;
  iban: string;
  account_number: string | null;
  qr_code_url: string | null;
  is_default: boolean;
  is_active: boolean;
};

function getAccessToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

export default function SettingsPage() {
  const [academyName, setAcademyName] =
    useState("أكاديمية المنال");

  const [whatsappNumber, setWhatsappNumber] =
    useState("");

  const [contactEmail, setContactEmail] =
    useState("");

  const [bankName, setBankName] =
    useState("");

  const [accountName, setAccountName] =
    useState("الحساب الرئيسي");

  const [beneficiaryName, setBeneficiaryName] =
    useState("");

  const [iban, setIban] =
    useState("");

  const [accountNumber, setAccountNumber] =
    useState("");

  const [qrCodeUrl, setQrCodeUrl] =
    useState("");

  const [paymentInstructions, setPaymentInstructions] =
    useState(
      "يرجى تحويل رسوم الدورة ثم رفع إيصال السداد من خلال المنصة."
    );

  const [settingsId, setSettingsId] =
    useState<string | null>(null);

  const [bankAccountId, setBankAccountId] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [copied, setCopied] =
    useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    setLoading(true);
    setError("");

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken = getAccessToken();

    if (!supabaseUrl || !supabaseKey) {
      setError("إعدادات Supabase غير مكتملة.");
      setLoading(false);
      return;
    }

    if (!accessToken) {
      setError(
        "انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول مرة أخرى."
      );
      setLoading(false);
      return;
    }

    try {
      const settingsResponse = await fetch(
        `${supabaseUrl}/rest/v1/academy_settings?select=*&limit=1`,
        {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
          },
          cache: "no-store",
        }
      );

      if (!settingsResponse.ok) {
        throw new Error(
          "تعذر تحميل إعدادات الأكاديمية."
        );
      }

      const settingsData: AcademySettingsRow[] =
        await settingsResponse.json();

      if (settingsData.length > 0) {
        const currentSettings =
          settingsData[0];

        setSettingsId(currentSettings.id);

        setAcademyName(
          currentSettings.academy_name ||
            "أكاديمية المنال"
        );

        setWhatsappNumber(
          currentSettings.whatsapp_number || ""
        );

        setContactEmail(
          currentSettings.contact_email || ""
        );

        setPaymentInstructions(
          currentSettings.payment_instructions ||
            "يرجى تحويل رسوم الدورة ثم رفع إيصال السداد من خلال المنصة."
        );

        if (currentSettings.bank_account_id) {
          setBankAccountId(
            currentSettings.bank_account_id
          );

          await loadBankAccount(
            currentSettings.bank_account_id
          );
        }
      } else {
        /*
          إذا لم توجد إعدادات بعد،
          نبحث عن حساب بنكي افتراضي إن كان موجودًا.
        */
        const bankResponse = await fetch(
          `${supabaseUrl}/rest/v1/bank_accounts?is_default=eq.true&is_active=eq.true&select=*&limit=1`,
          {
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${accessToken}`,
            },
            cache: "no-store",
          }
        );

        if (bankResponse.ok) {
          const bankData: BankAccountRow[] =
            await bankResponse.json();

          if (bankData.length > 0) {
            fillBankFields(bankData[0]);
          }
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل الإعدادات."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadBankAccount(id: string) {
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
      return;
    }

    const response = await fetch(
      `${supabaseUrl}/rest/v1/bank_accounts?id=eq.${encodeURIComponent(
        id
      )}&select=*&limit=1`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return;
    }

    const data: BankAccountRow[] =
      await response.json();

    if (data.length > 0) {
      fillBankFields(data[0]);
    }
  }

  function fillBankFields(
    bank: BankAccountRow
  ) {
    setBankAccountId(bank.id);

    setAccountName(
      bank.account_name || "الحساب الرئيسي"
    );

    setBankName(
      bank.bank_name || ""
    );

    setBeneficiaryName(
      bank.beneficiary_name || ""
    );

    setIban(
      bank.iban || ""
    );

    setAccountNumber(
      bank.account_number || ""
    );

    setQrCodeUrl(
      bank.qr_code_url || ""
    );
  }

  function normalizeWhatsapp(
    value: string
  ) {
    let number =
      value.replace(/\D/g, "");

    if (
      number.startsWith("05") &&
      number.length === 10
    ) {
      number =
        "966" + number.substring(1);
    }

    return number;
  }

  async function copyIban() {
    if (!iban.trim()) return;

    try {
      await navigator.clipboard.writeText(
        iban.trim()
      );

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1600);
    } catch {
      setError(
        "تعذر نسخ الآيبان."
      );
    }
  }

  async function handleSave() {
    setError("");
    setSuccess("");

    if (!academyName.trim()) {
      setError(
        "يرجى كتابة اسم الأكاديمية."
      );
      return;
    }

    if (!bankName.trim()) {
      setError(
        "يرجى كتابة اسم البنك."
      );
      return;
    }

    if (!beneficiaryName.trim()) {
      setError(
        "يرجى كتابة اسم المستفيد."
      );
      return;
    }

    if (!iban.trim()) {
      setError(
        "يرجى كتابة رقم الآيبان."
      );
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
        "انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول مرة أخرى."
      );
      return;
    }

    try {
      setSaving(true);

      let finalBankAccountId =
        bankAccountId;

      const bankPayload = {
        account_name:
          accountName.trim() ||
          "الحساب الرئيسي",

        bank_name:
          bankName.trim(),

        beneficiary_name:
          beneficiaryName.trim(),

        iban:
          iban.trim(),

        account_number:
          accountNumber.trim() || null,

        qr_code_url:
          qrCodeUrl.trim() || null,

        is_default: true,
        is_active: true,
      };

      if (finalBankAccountId) {
        const updateBankResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/bank_accounts?id=eq.${encodeURIComponent(
              finalBankAccountId
            )}`,
            {
              method: "PATCH",
              headers: {
                apikey: supabaseKey,
                Authorization: `Bearer ${accessToken}`,
                "Content-Type":
                  "application/json",
                Prefer:
                  "return=representation",
              },
              body: JSON.stringify(
                bankPayload
              ),
            }
          );

        if (!updateBankResponse.ok) {
          let message =
            "تعذر تحديث بيانات الحساب البنكي.";

          try {
            const result =
              await updateBankResponse.json();

            if (result?.message) {
              message =
                result.message;
            }
          } catch {}

          throw new Error(message);
        }
      } else {
        const createBankResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/bank_accounts`,
            {
              method: "POST",
              headers: {
                apikey: supabaseKey,
                Authorization: `Bearer ${accessToken}`,
                "Content-Type":
                  "application/json",
                Prefer:
                  "return=representation",
              },
              body: JSON.stringify(
                bankPayload
              ),
            }
          );

        if (!createBankResponse.ok) {
          let message =
            "تعذر حفظ بيانات الحساب البنكي.";

          try {
            const result =
              await createBankResponse.json();

            if (result?.message) {
              message =
                result.message;
            }
          } catch {}

          throw new Error(message);
        }

        const createdBanks: BankAccountRow[] =
          await createBankResponse.json();

        if (!createdBanks.length) {
          throw new Error(
            "لم يتم إنشاء الحساب البنكي."
          );
        }

        finalBankAccountId =
          createdBanks[0].id;

        setBankAccountId(
          finalBankAccountId
        );
      }

      const settingsPayload = {
        academy_name:
          academyName.trim(),

        whatsapp_number:
          normalizeWhatsapp(
            whatsappNumber
          ) || null,

        contact_email:
          contactEmail
            .trim()
            .toLowerCase() || null,

        bank_account_id:
          finalBankAccountId,

        payment_instructions:
          paymentInstructions.trim() ||
          null,
      };

      if (settingsId) {
        const updateSettingsResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/academy_settings?id=eq.${encodeURIComponent(
              settingsId
            )}`,
            {
              method: "PATCH",
              headers: {
                apikey: supabaseKey,
                Authorization: `Bearer ${accessToken}`,
                "Content-Type":
                  "application/json",
                Prefer:
                  "return=representation",
              },
              body: JSON.stringify(
                settingsPayload
              ),
            }
          );

        if (!updateSettingsResponse.ok) {
          let message =
            "تعذر تحديث إعدادات الأكاديمية.";

          try {
            const result =
              await updateSettingsResponse.json();

            if (result?.message) {
              message =
                result.message;
            }
          } catch {}

          throw new Error(message);
        }
      } else {
        const createSettingsResponse =
          await fetch(
            `${supabaseUrl}/rest/v1/academy_settings`,
            {
              method: "POST",
              headers: {
                apikey: supabaseKey,
                Authorization: `Bearer ${accessToken}`,
                "Content-Type":
                  "application/json",
                Prefer:
                  "return=representation",
              },
              body: JSON.stringify(
                settingsPayload
              ),
            }
          );

        if (!createSettingsResponse.ok) {
          let message =
            "تعذر حفظ إعدادات الأكاديمية.";

          try {
            const result =
              await createSettingsResponse.json();

            if (result?.message) {
              message =
                result.message;
            }
          } catch {}

          throw new Error(message);
        }

        const createdSettings: AcademySettingsRow[] =
          await createSettingsResponse.json();

        if (createdSettings.length > 0) {
          setSettingsId(
            createdSettings[0].id
          );
        }
      }

      setSuccess(
        "تم حفظ بيانات الأكاديمية والحساب البنكي والتواصل بنجاح."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حفظ الإعدادات."
      );
    } finally {
      setSaving(false);
    }
  }

  const whatsappPreview =
    normalizeWhatsapp(
      whatsappNumber
    );

  const whatsappLink =
    whatsappPreview
      ? `https://wa.me/${whatsappPreview}`
      : "";

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f8f5ef]"
      >
        <div className="text-center text-[#102f4c]">
          <Loader2
            size={34}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل الإعدادات...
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
              إعدادات الأكاديمية
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#758397] sm:text-base">
              بيانات التواصل والتحويل البنكي
              التي ستظهر للمتدربين أثناء
              التسجيل والسداد.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 font-bold text-white transition hover:bg-[#173e61] disabled:opacity-60 sm:w-auto"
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
              ? "جاري الحفظ..."
              : "حفظ الإعدادات"}
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-[#f2cccc] bg-[#fdecec] px-5 py-4 text-sm font-bold leading-7 text-[#b94a4a]">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#cfe7d7] bg-[#eaf6ef] px-5 py-4 text-sm font-bold leading-7 text-[#3d875f]">
            <CheckCircle2
              size={20}
              className="mt-1 shrink-0"
            />

            {success}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <section className="space-y-6">
            {/* الأكاديمية */}
            <SettingsCard
              icon={<Building2 size={21} />}
              title="بيانات الأكاديمية"
              description="الاسم الذي سيظهر داخل المنصة."
            >
              <Field
                label="اسم الأكاديمية"
                value={academyName}
                onChange={setAcademyName}
                placeholder="أكاديمية المنال"
              />
            </SettingsCard>

            {/* التواصل */}
            <SettingsCard
              icon={<MessageCircle size={21} />}
              title="التواصل"
              description="تظهر هذه الوسائل للمتدرب أثناء التسجيل أو عند طلب المساعدة."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  label="رقم واتساب الأكاديمية"
                  value={whatsappNumber}
                  onChange={setWhatsappNumber}
                  placeholder="مثال: 05xxxxxxxx"
                />

                <Field
                  label="بريد التواصل"
                  value={contactEmail}
                  onChange={setContactEmail}
                  placeholder="example@email.com"
                  type="email"
                />
              </div>

              <div className="mt-5 rounded-xl bg-[#faf8f4] p-4">
                <p className="text-xs text-[#7c8898]">
                  معاينة التواصل
                </p>

                <div className="mt-3 flex flex-wrap gap-3">
                  {whatsappLink && (
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-2.5 text-sm font-bold text-[#3d875f]"
                    >
                      <MessageCircle size={17} />
                      واتساب
                    </a>
                  )}

                  {contactEmail && (
                    <a
                      href={`mailto:${contactEmail}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#ded5c7] px-4 py-2.5 text-sm font-bold"
                    >
                      <Mail size={17} />
                      البريد الإلكتروني
                    </a>
                  )}
                </div>
              </div>
            </SettingsCard>

            {/* الحساب البنكي */}
            <SettingsCard
              icon={<Banknote size={21} />}
              title="الحساب البنكي"
              description="يظهر للمتدرب عند التسجيل في البرامج المدفوعة."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  label="اسم الحساب داخل المنصة"
                  value={accountName}
                  onChange={setAccountName}
                  placeholder="الحساب الرئيسي"
                />

                <Field
                  label="اسم البنك"
                  value={bankName}
                  onChange={setBankName}
                  placeholder="مثال: مصرف الراجحي"
                />

                <Field
                  label="اسم المستفيد"
                  value={beneficiaryName}
                  onChange={setBeneficiaryName}
                  placeholder="اسم صاحب الحساب"
                />

                <Field
                  label="رقم الحساب"
                  value={accountNumber}
                  onChange={setAccountNumber}
                  placeholder="اختياري"
                />
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-bold">
                  رقم الآيبان
                  <span className="mr-1 text-red-500">
                    *
                  </span>
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    value={iban}
                    onChange={(event) =>
                      setIban(event.target.value)
                    }
                    placeholder="SA..."
                    dir="ltr"
                    className="input-style flex-1 text-left"
                  />

                  <button
                    type="button"
                    onClick={copyIban}
                    disabled={!iban.trim()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#b88739] px-5 py-3 font-bold text-[#9d6d2a] disabled:opacity-40"
                  >
                    {copied ? (
                      <>
                        <CheckCircle2 size={17} />
                        تم النسخ
                      </>
                    ) : (
                      <>
                        <Copy size={17} />
                        نسخ الآيبان
                      </>
                    )}
                  </button>
                </div>
              </div>
            </SettingsCard>

            {/* QR */}
            <SettingsCard
              icon={<QrCode size={21} />}
              title="باركود التحويل"
              description="يمكن إضافة رابط صورة QR للحساب البنكي."
            >
              <Field
                label="رابط صورة الباركود"
                value={qrCodeUrl}
                onChange={setQrCodeUrl}
                placeholder="https://..."
              />

              {qrCodeUrl.trim() && (
                <div className="mt-5 rounded-2xl bg-[#faf8f4] p-5 text-center">
                  <p className="mb-4 text-sm font-bold">
                    معاينة الباركود
                  </p>

                  <img
                    src={qrCodeUrl}
                    alt="باركود التحويل"
                    className="mx-auto max-h-64 max-w-full rounded-xl object-contain"
                  />
                </div>
              )}

              <p className="mt-4 text-xs leading-6 text-[#8a96a5]">
                لاحقًا سنضيف لك رفع صورة
                الباركود مباشرة بدل وضع الرابط
                يدويًا.
              </p>
            </SettingsCard>

            {/* تعليمات السداد */}
            <SettingsCard
              icon={<CreditCard size={21} />}
              title="تعليمات السداد"
              description="رسالة تظهر للمتدرب قبل رفع الإيصال."
            >
              <textarea
                value={paymentInstructions}
                onChange={(event) =>
                  setPaymentInstructions(
                    event.target.value
                  )
                }
                rows={5}
                className="input-style resize-none"
                placeholder="اكتبي تعليمات التحويل..."
              />
            </SettingsCard>
          </section>

          {/* الجانب */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6 xl:sticky xl:top-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                  <Settings size={22} />
                </div>

                <div>
                  <p className="text-xs text-[#7c8898]">
                    ملخص الإعدادات
                  </p>

                  <p className="mt-1 font-bold">
                    {academyName ||
                      "الأكاديمية"}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <SummaryRow
                  icon={<Smartphone size={16} />}
                  label="واتساب"
                  value={
                    whatsappNumber ||
                    "غير مضاف"
                  }
                />

                <SummaryRow
                  icon={<Mail size={16} />}
                  label="البريد"
                  value={
                    contactEmail ||
                    "غير مضاف"
                  }
                />

                <SummaryRow
                  icon={<Banknote size={16} />}
                  label="البنك"
                  value={
                    bankName ||
                    "غير مضاف"
                  }
                />

                <SummaryRow
                  icon={<Clipboard size={16} />}
                  label="الآيبان"
                  value={
                    iban ||
                    "غير مضاف"
                  }
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#eadfce] bg-[#fffaf2] p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={20}
                  className="mt-1 shrink-0 text-[#b88739]"
                />

                <div>
                  <h3 className="font-bold">
                    استخدام تلقائي
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-[#657487]">
                    بعد حفظ هذه البيانات،
                    ستظهر تلقائيًا في صفحة
                    التسجيل والسداد لجميع
                    الدورات المدفوعة.
                  </p>
                </div>
              </div>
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
    <section className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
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
    </section>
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

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="border-b border-[#f0ebe3] pb-4 last:border-0 last:pb-0">
      <div className="flex items-center gap-2 text-xs text-[#7c8898]">
        <span className="text-[#b88739]">
          {icon}
        </span>

        {label}
      </div>

      <p
        className="mt-2 break-all text-sm font-bold"
        dir={
          label === "الآيبان"
            ? "ltr"
            : undefined
        }
      >
        {value}
      </p>
    </div>
  );
}
