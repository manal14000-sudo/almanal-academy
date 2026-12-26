"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  Mail,
  MessageSquareText,
  Phone,
  RotateCcw,
  UserCheck,
  UserRound,
  UserRoundX,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type DatabaseStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

type MembershipRequest = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  status: DatabaseStatus;
  admin_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

type ArabicStatus =
  | "بانتظار القبول"
  | "مقبول"
  | "مرفوض"
  | "موقوف";

export default function MembershipRequestPage() {
  const params = useParams();

  const requestId = useMemo(() => {
    const value = params?.id;

    if (Array.isArray(value)) {
      return value[0] ?? "";
    }

    return typeof value === "string" ? value : "";
  }, [params]);

  const [request, setRequest] =
    useState<MembershipRequest | null>(null);

  const [adminNotes, setAdminNotes] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [savingNotes, setSavingNotes] =
    useState(false);

  const [updatingStatus, setUpdatingStatus] =
    useState(false);

  const [error, setError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  useEffect(() => {
    if (!requestId) {
      return;
    }

    async function loadRequest() {
      setLoading(true);
      setError("");
      setSuccessMessage("");

      try {
        const supabaseUrl =
          process.env.NEXT_PUBLIC_SUPABASE_URL;

        const supabaseKey =
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        const accessToken =
          getAccessToken();

        if (!supabaseUrl || !supabaseKey) {
          throw new Error(
            "إعدادات Supabase غير مكتملة."
          );
        }

        if (!accessToken) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(
          `${supabaseUrl}/rest/v1/membership_requests?id=eq.${requestId}&select=*`,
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

        if (response.status === 401) {
          clearSession();
          window.location.href = "/login";
          return;
        }

        if (!response.ok) {
          const result = await response.json();

          throw new Error(
            result?.message ||
              "تعذر تحميل تفاصيل طلب العضوية."
          );
        }

        const data =
          (await response.json()) as MembershipRequest[];

        if (!data.length) {
          throw new Error(
            "لم يتم العثور على طلب العضوية."
          );
        }

        const item = data[0];

        setRequest(item);
        setAdminNotes(
          item.admin_notes ?? ""
        );
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError(
            "حدث خطأ أثناء تحميل الطلب."
          );
        }
      } finally {
        setLoading(false);
      }
    }

    loadRequest();
  }, [requestId]);

  async function updateStatus(
    newStatus: DatabaseStatus
  ) {
    if (!request) {
      return;
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken =
      getAccessToken();

    if (
      !supabaseUrl ||
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "انتهت جلسة الدخول. يُرجى تسجيل الدخول مرة أخرى."
      );
      return;
    }

    setUpdatingStatus(true);
    setError("");
    setSuccessMessage("");

    try {
      const reviewedAt =
        newStatus === "approved" ||
        newStatus === "rejected"
          ? new Date().toISOString()
          : request.reviewed_at;

      const response = await fetch(
        `${supabaseUrl}/rest/v1/membership_requests?id=eq.${request.id}`,
        {
          method: "PATCH",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
          body: JSON.stringify({
            status: newStatus,
            reviewed_at: reviewedAt,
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

        throw new Error(
          result?.message ||
            "تعذر تحديث حالة الطلب."
        );
      }

      const data =
        (await response.json()) as MembershipRequest[];

      if (data.length) {
        setRequest(data[0]);
      } else {
        setRequest((current) =>
          current
            ? {
                ...current,
                status: newStatus,
                reviewed_at: reviewedAt,
                updated_at:
                  new Date().toISOString(),
              }
            : current
        );
      }

      setSuccessMessage(
        getStatusSuccessMessage(
          newStatus
        )
      );
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "حدث خطأ أثناء تحديث حالة الطلب."
        );
      }
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function saveNotes() {
    if (!request) {
      return;
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken =
      getAccessToken();

    if (
      !supabaseUrl ||
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "انتهت جلسة الدخول. يُرجى تسجيل الدخول مرة أخرى."
      );
      return;
    }

    setSavingNotes(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/membership_requests?id=eq.${request.id}`,
        {
          method: "PATCH",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
          body: JSON.stringify({
            admin_notes:
              adminNotes.trim() || null,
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

        throw new Error(
          result?.message ||
            "تعذر حفظ ملاحظات الإدارة."
        );
      }

      const data =
        (await response.json()) as MembershipRequest[];

      if (data.length) {
        setRequest(data[0]);
      }

      setSuccessMessage(
        "تم حفظ ملاحظات الإدارة بنجاح."
      );
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "حدث خطأ أثناء حفظ الملاحظات."
        );
      }
    } finally {
      setSavingNotes(false);
    }
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f2f7f6] px-4 text-[#1d3540]"
      >
        <div className="text-center">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-[#2a6670]"
          />

          <p className="mt-4 font-bold text-[#4a6470]">
            جاري تحميل تفاصيل الطلب...
          </p>
        </div>
      </main>
    );
  }

  if (!request) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f2f7f6] px-4 text-[#1d3540]"
      >
        <div className="w-full max-w-xl rounded-3xl border border-[#cfe0dc] bg-white p-6 text-center shadow-sm sm:p-8">
          <XCircle
            size={38}
            className="mx-auto text-[#b94a4a]"
          />

          <h1 className="mt-4 text-2xl font-bold">
            تعذر فتح الطلب
          </h1>

          <p className="mt-3 leading-7 text-[#4a6470]">
            {error ||
              "لم يتم العثور على طلب العضوية."}
          </p>

          <Link
            href="/trainer/memberships"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1d3540] px-5 py-3 font-bold text-white"
          >
            <ArrowRight size={16} />
            العودة إلى طلبات العضوية
          </Link>
        </div>
      </main>
    );
  }

  const arabicStatus =
    getArabicStatus(request.status);

  const statusHistory =
    buildStatusHistory(request);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f2f7f6] text-[#1d3540]"
    >
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-6 flex flex-col gap-5 sm:mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/trainer/memberships"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
            >
              <ArrowRight size={16} />
              العودة إلى طلبات العضوية
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              تفاصيل طلب العضوية
            </h1>

            <p className="mt-2 text-sm leading-7 text-[#4a6470] sm:text-base">
              مراجعة بيانات الطلب واتخاذ الإجراء المناسب.
            </p>
          </div>

          <MembershipStatus
            value={arabicStatus}
          />
        </div>

        {/* رسائل */}
        {error && (
          <div className="mb-5 rounded-2xl border border-[#f1cccc] bg-[#fff1f1] p-4 text-sm font-bold leading-7 text-[#b94a4a]">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-5 rounded-2xl border border-[#cde9d8] bg-[#edf8f1] p-4 text-sm font-bold leading-7 text-[#3d875f]">
            {successMessage}
          </div>
        )}

        {/* بطاقة العضو */}
        <section className="mb-6 rounded-3xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#e3efec] text-[#2a6670] sm:h-20 sm:w-20 sm:rounded-3xl">
                <UserRound
                  size={32}
                  className="sm:hidden"
                />

                <UserRound
                  size={36}
                  className="hidden sm:block"
                />
              </div>

              <div className="min-w-0">
                <h2 className="break-words text-xl font-bold sm:text-2xl">
                  {request.full_name}
                </h2>

                <p className="mt-2 break-all text-xs text-[#4a6470] sm:text-sm">
                  رقم الطلب: {request.id}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <InfoPill
                icon={
                  <CalendarDays size={15} />
                }
                text={formatDate(
                  request.created_at
                )}
              />

              <InfoPill
                icon={<Phone size={15} />}
                text={request.phone}
              />

              <InfoPill
                icon={<Mail size={15} />}
                text={request.email}
              />
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* المحتوى */}
          <section className="space-y-6">
            {/* البيانات */}
            <div className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={
                  <BadgeCheck size={20} />
                }
                title="بيانات طلب العضوية"
              />

              <div className="mt-6 grid gap-4 sm:gap-5 md:grid-cols-2">
                <InfoItem
                  label="الاسم"
                  value={request.full_name}
                />

                <InfoItem
                  label="رقم الجوال"
                  value={request.phone}
                  icon={
                    <Phone size={15} />
                  }
                />

                <InfoItem
                  label="البريد الإلكتروني"
                  value={request.email}
                  icon={
                    <Mail size={15} />
                  }
                />

                <InfoItem
                  label="تاريخ تقديم الطلب"
                  value={formatDate(
                    request.created_at
                  )}
                  icon={
                    <CalendarDays
                      size={15}
                    />
                  }
                />
              </div>
            </div>

            {/* سجل الحالة */}
            <div className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={<Clock3 size={20} />}
                title="سجل حالة الطلب"
              />

              <div className="mt-6 space-y-5">
                {statusHistory.map(
                  (item, index) => (
                    <div
                      key={item.id}
                      className="relative flex gap-4"
                    >
                      {index <
                        statusHistory.length -
                          1 && (
                        <div className="absolute right-[17px] top-9 h-[calc(100%+4px)] w-px bg-[#e4dccf]" />
                      )}

                      <div
                        className={`relative z-10 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                          item.completed
                            ? "bg-[#eaf6ef] text-[#3d875f]"
                            : "bg-[#e3efec] text-[#2a6670]"
                        }`}
                      >
                        {item.completed ? (
                          <CheckCircle2
                            size={18}
                          />
                        ) : (
                          <Clock3
                            size={18}
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 rounded-xl bg-[#f2f7f6] p-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <h3 className="font-bold">
                            {item.title}
                          </h3>

                          <span className="text-xs text-[#4a6470]">
                            {item.date}
                          </span>
                        </div>

                        <p className="mt-2 text-sm leading-6 text-[#4a6470]">
                          {
                            item.description
                          }
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* ملاحظات الإدارة */}
            <div className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
              <SectionHeader
                icon={
                  <MessageSquareText
                    size={20}
                  />
                }
                title="ملاحظات الإدارة"
              />

              <textarea
                rows={5}
                value={adminNotes}
                onChange={(event) =>
                  setAdminNotes(
                    event.target.value
                  )
                }
                placeholder="كتابة ملاحظة داخلية عن طلب العضوية..."
                className="input-style mt-6 resize-none"
              />

              <div className="mt-4 flex justify-stretch sm:justify-end">
                <button
                  type="button"
                  onClick={saveNotes}
                  disabled={savingNotes}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d3540] px-5 py-3 text-sm font-bold text-white disabled:opacity-60 sm:w-auto"
                >
                  {savingNotes && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {savingNotes
                    ? "جاري الحفظ..."
                    : "حفظ الملاحظة"}
                </button>
              </div>
            </div>
          </section>

          {/* الإجراءات */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold">
                حالة الطلب
              </h3>

              <div className="mt-5 rounded-xl bg-[#f2f7f6] p-5 text-center">
                <MembershipStatus
                  value={arabicStatus}
                />

                <p className="mt-3 text-sm leading-6 text-[#4a6470]">
                  {getStatusDescription(
                    request.status
                  )}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-5 text-lg font-bold">
                إجراءات الطلب
              </h3>

              {request.status ===
                "pending" && (
                <>
                  <button
                    type="button"
                    disabled={
                      updatingStatus
                    }
                    onClick={() =>
                      updateStatus(
                        "approved"
                      )
                    }
                    className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-3 font-bold text-[#3d875f] disabled:opacity-50"
                  >
                    {updatingStatus ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <UserCheck
                        size={18}
                      />
                    )}

                    قبول العضوية
                  </button>

                  <button
                    type="button"
                    disabled={
                      updatingStatus
                    }
                    onClick={() =>
                      updateStatus(
                        "rejected"
                      )
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#fdecec] px-4 py-3 font-bold text-[#b94a4a] disabled:opacity-50"
                  >
                    <XCircle size={18} />
                    رفض الطلب
                  </button>
                </>
              )}

              {request.status ===
                "approved" && (
                <button
                  type="button"
                  disabled={
                    updatingStatus
                  }
                  onClick={() =>
                    updateStatus(
                      "suspended"
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#d66b6b] px-4 py-3 font-bold text-[#b94a4a] disabled:opacity-50"
                >
                  <UserRoundX
                    size={18}
                  />
                  إيقاف العضوية
                </button>
              )}

              {request.status ===
                "suspended" && (
                <button
                  type="button"
                  disabled={
                    updatingStatus
                  }
                  onClick={() =>
                    updateStatus(
                      "approved"
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#2a6670] px-4 py-3 font-bold text-[#2a6670] disabled:opacity-50"
                >
                  <RotateCcw
                    size={17}
                  />
                  إعادة تفعيل العضوية
                </button>
              )}

              {request.status ===
                "rejected" && (
                <button
                  type="button"
                  disabled={
                    updatingStatus
                  }
                  onClick={() =>
                    updateStatus(
                      "approved"
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#2a6670] px-4 py-3 font-bold text-[#2a6670] disabled:opacity-50"
                >
                  <UserCheck
                    size={18}
                  />
                  قبول الطلب لاحقًا
                </button>
              )}
            </div>

            <div className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-3 text-lg font-bold">
                بعد قبول العضوية
              </h3>

              <p className="text-sm leading-7 text-[#4a6470]">
                بعد الموافقة سيُطلب من المتدرب استكمال بياناته الشخصية:
                الهوية، تاريخ الميلاد، النوع، المؤهل وجهة العمل.
              </p>

              <Link
                href="/profile/complete"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#2a6670] px-4 py-3 font-bold text-[#2a6670]"
              >
                معاينة صفحة استكمال البيانات
                <ArrowRight size={16} />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function SectionHeader({
  icon,
  title,
}: {
  icon: ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e3efec] text-[#2a6670]">
        {icon}
      </span>

      <h2 className="text-lg font-bold sm:text-xl">
        {title}
      </h2>
    </div>
  );
}

function InfoItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-[#f2f7f6] p-4">
      <p className="mb-2 text-xs text-[#4a6470]">
        {label}
      </p>

      <div className="flex min-w-0 items-center gap-2 font-bold">
        {icon && (
          <span className="shrink-0 text-[#2a6670]">
            {icon}
          </span>
        )}

        <span className="break-all">
          {value}
        </span>
      </div>
    </div>
  );
}

function InfoPill({
  icon,
  text,
}: {
  icon: ReactNode;
  text: string;
}) {
  return (
    <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#f2f7f6] px-4 py-2 text-sm font-bold">
      <span className="shrink-0 text-[#2a6670]">
        {icon}
      </span>

      <span className="break-all">
        {text}
      </span>
    </span>
  );
}

function MembershipStatus({
  value,
}: {
  value: ArabicStatus;
}) {
  let className =
    "bg-[#e6efed] text-[#666]";

  if (
    value === "بانتظار القبول"
  ) {
    className =
      "bg-[#e3efec] text-[#2a6670]";
  }

  if (value === "مقبول") {
    className =
      "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (value === "مرفوض") {
    className =
      "bg-[#fdecec] text-[#b94a4a]";
  }

  if (value === "موقوف") {
    className =
      "bg-[#eef0f3] text-[#5e6773]";
  }

  return (
    <span
      className={`inline-flex rounded-full px-4 py-2 text-sm font-bold ${className}`}
    >
      {value}
    </span>
  );
}

function getArabicStatus(
  status: DatabaseStatus
): ArabicStatus {
  switch (status) {
    case "approved":
      return "مقبول";

    case "rejected":
      return "مرفوض";

    case "suspended":
      return "موقوف";

    default:
      return "بانتظار القبول";
  }
}

function getStatusDescription(
  status: DatabaseStatus
) {
  switch (status) {
    case "approved":
      return "تم قبول طلب العضوية من الإدارة.";

    case "rejected":
      return "تم رفض طلب العضوية.";

    case "suspended":
      return "تم إيقاف هذه العضوية مؤقتًا.";

    default:
      return "هذا الطلب بانتظار اتخاذ قرار من الإدارة.";
  }
}

function getStatusSuccessMessage(
  status: DatabaseStatus
) {
  switch (status) {
    case "approved":
      return "تم قبول العضوية بنجاح.";

    case "rejected":
      return "تم رفض طلب العضوية.";

    case "suspended":
      return "تم إيقاف العضوية.";

    default:
      return "تم تحديث حالة الطلب.";
  }
}

function formatDate(
  value: string | null
) {
  if (!value) {
    return "—";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    ).format(new Date(value));
  } catch {
    return value;
  }
}

function buildStatusHistory(
  request: MembershipRequest
) {
  const items = [
    {
      id: "created",
      title:
        "تم إرسال طلب العضوية",
      date: formatDate(
        request.created_at
      ),
      description:
        "تم استلام طلب العضوية وإضافته إلى قائمة المراجعة.",
      completed: true,
    },
  ];

  if (
    request.status === "pending"
  ) {
    items.push({
      id: "pending",
      title:
        "بانتظار مراجعة الإدارة",
      date: formatDate(
        request.updated_at
      ),
      description:
        "لم يتم اتخاذ قرار على الطلب حتى الآن.",
      completed: false,
    });

    return items;
  }

  if (
    request.status === "approved"
  ) {
    items.push({
      id: "approved",
      title: "تم قبول العضوية",
      date: formatDate(
        request.reviewed_at ??
          request.updated_at
      ),
      description:
        "تم اعتماد طلب العضوية من الإدارة.",
      completed: true,
    });
  }

  if (
    request.status === "rejected"
  ) {
    items.push({
      id: "rejected",
      title: "تم رفض الطلب",
      date: formatDate(
        request.reviewed_at ??
          request.updated_at
      ),
      description:
        "تم رفض طلب العضوية من الإدارة.",
      completed: true,
    });
  }

  if (
    request.status === "suspended"
  ) {
    items.push({
      id: "suspended",
      title: "تم إيقاف العضوية",
      date: formatDate(
        request.updated_at
      ),
      description:
        "تم إيقاف العضوية مؤقتًا من الإدارة.",
      completed: true,
    });
  }

  return items;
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
