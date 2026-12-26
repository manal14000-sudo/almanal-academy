"use client";

import Link from "next/link";
import { AutoApproveCard } from "@/components/AutoApproveCard";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Eye,
  Loader2,
  Mail,
  Phone,
  RefreshCcw,
  Search,
  UserCheck,
  UserRoundX,
  XCircle,
} from "lucide-react";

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

export default function MembershipsPage() {
  const [requests, setRequests] = useState<
    MembershipRequest[]
  >([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("الكل");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [updatingId, setUpdatingId] = useState<
    string | null
  >(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const supabaseUrl =
        process.env.NEXT_PUBLIC_SUPABASE_URL;

      const supabaseKey =
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      const accessToken =
        localStorage.getItem("academy_access_token");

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
        `${supabaseUrl}/rest/v1/membership_requests?select=*&order=created_at.desc`,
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
        localStorage.removeItem(
          "academy_access_token"
        );

        localStorage.removeItem(
          "academy_refresh_token"
        );

        localStorage.removeItem("academy_user");

        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        const result = await response.json();

        throw new Error(
          result?.message ||
            "تعذر تحميل طلبات العضوية."
        );
      }

      const data =
        (await response.json()) as MembershipRequest[];

      setRequests(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "حدث خطأ أثناء تحميل طلبات العضوية."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const filteredRequests = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesSearch =
        !normalizedSearch ||
        request.full_name
          .toLowerCase()
          .includes(normalizedSearch) ||
        request.email
          .toLowerCase()
          .includes(normalizedSearch) ||
        request.phone.includes(normalizedSearch);

      const arabicStatus = getArabicStatus(
        request.status
      );

      const matchesStatus =
        status === "الكل" ||
        arabicStatus === status;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, status]);

  const statistics = useMemo(() => {
    return {
      pending: requests.filter(
        (item) => item.status === "pending"
      ).length,

      approved: requests.filter(
        (item) => item.status === "approved"
      ).length,

      rejected: requests.filter(
        (item) => item.status === "rejected"
      ).length,

      suspended: requests.filter(
        (item) => item.status === "suspended"
      ).length,
    };
  }, [requests]);

  async function updateStatus(
    requestId: string,
    newStatus: DatabaseStatus
  ) {
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken =
      localStorage.getItem("academy_access_token");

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

    setUpdatingId(requestId);
    setError("");

    try {
      const reviewedAt =
        newStatus === "approved" ||
        newStatus === "rejected"
          ? new Date().toISOString()
          : null;

      const response = await fetch(
        `${supabaseUrl}/rest/v1/membership_requests?id=eq.${requestId}`,
        {
          method: "PATCH",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({
            status: newStatus,
            reviewed_at: reviewedAt,
          }),
        }
      );

      if (response.status === 401) {
        localStorage.removeItem(
          "academy_access_token"
        );

        localStorage.removeItem(
          "academy_refresh_token"
        );

        localStorage.removeItem("academy_user");

        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        const result = await response.json();

        throw new Error(
          result?.message ||
            "تعذر تحديث حالة العضوية."
        );
      }

      setRequests((current) =>
        current.map((request) =>
          request.id === requestId
            ? {
                ...request,
                status: newStatus,
                reviewed_at: reviewedAt,
                updated_at:
                  new Date().toISOString(),
              }
            : request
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
      setUpdatingId(null);
    }
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f2f7f6] text-[#1d3540]"
    >
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-5 sm:py-8 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href="/trainer"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
            >
              <ArrowRight size={16} />
              العودة إلى لوحة المدرب
            </Link>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              طلبات العضوية
            </h1>

            <p className="mt-2 text-sm leading-7 text-[#4a6470] sm:text-base">
              مراجعة طلبات العضوية الحقيقية
              وقبول أو رفض أو إيقاف الحسابات.
            </p>
          </div>

          <button
            type="button"
            onClick={loadRequests}
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#cfe0dc] bg-white px-4 py-3 text-sm font-bold transition hover:bg-[#f2f7f6] disabled:opacity-60 sm:w-auto"
          >
            <RefreshCcw
              size={16}
              className={
                loading ? "animate-spin" : ""
              }
            />

            تحديث البيانات
          </button>
        </div>

        <AutoApproveCard onChanged={loadRequests} />

        {/* الخطأ */}
        {error && (
          <div className="mb-6 rounded-2xl border border-[#f1cccc] bg-[#fff1f1] p-4 text-sm font-bold leading-7 text-[#b94a4a]">
            {error}
          </div>
        )}

        {/* الإحصائيات */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:mb-8 sm:gap-4 xl:grid-cols-4">
          <StatCard
            title="بانتظار القبول"
            value={statistics.pending}
            icon={<Clock3 size={22} />}
          />

          <StatCard
            title="الطلبات المقبولة"
            value={statistics.approved}
            icon={<UserCheck size={22} />}
          />

          <StatCard
            title="الطلبات المرفوضة"
            value={statistics.rejected}
            icon={<XCircle size={22} />}
          />

          <StatCard
            title="العضويات الموقوفة"
            value={statistics.suspended}
            icon={<UserRoundX size={22} />}
          />
        </section>

        {/* البحث والفلترة */}
        <section className="mb-6 rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
            <div className="relative">
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4a6470]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="البحث بالاسم أو البريد أو رقم الجوال..."
                className="input-style pr-12"
              />
            </div>

            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
              className="input-style"
            >
              <option>الكل</option>
              <option>بانتظار القبول</option>
              <option>مقبول</option>
              <option>مرفوض</option>
              <option>موقوف</option>
            </select>
          </div>
        </section>

        {/* التحميل */}
        {loading ? (
          <section className="flex min-h-[300px] items-center justify-center rounded-2xl border border-[#cfe0dc] bg-white shadow-sm">
            <div className="text-center">
              <Loader2
                size={34}
                className="mx-auto animate-spin text-[#2a6670]"
              />

              <p className="mt-4 font-bold text-[#4a6470]">
                جاري تحميل طلبات العضوية...
              </p>
            </div>
          </section>
        ) : (
          <>
            {/* الجوال والآيباد */}
            <section className="space-y-4 lg:hidden">
              <div className="mb-2">
                <h2 className="text-xl font-bold">
                  سجل طلبات العضوية
                </h2>

                <p className="mt-1 text-sm text-[#4a6470]">
                  عدد النتائج:{" "}
                  {filteredRequests.length}
                </p>
              </div>

              {filteredRequests.length === 0 ? (
                <EmptyState />
              ) : (
                filteredRequests.map((request) => {
                  const arabicStatus =
                    getArabicStatus(
                      request.status
                    );

                  return (
                    <article
                      key={request.id}
                      className="rounded-2xl border border-[#cfe0dc] bg-white p-5 shadow-sm"
                    >
                      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold">
                            {request.full_name}
                          </h3>

                          <p className="mt-1 text-xs text-[#4a6470]">
                            {formatDate(
                              request.created_at
                            )}
                          </p>
                        </div>

                        <MembershipStatus
                          value={arabicStatus}
                        />
                      </div>

                      <div className="space-y-3 rounded-xl bg-[#f2f7f6] p-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Mail
                            size={15}
                            className="shrink-0 text-[#2a6670]"
                          />

                          <span
                            dir="ltr"
                            className="break-all"
                          >
                            {request.email}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Phone
                            size={15}
                            className="shrink-0 text-[#2a6670]"
                          />

                          <span dir="ltr">
                            {request.phone}
                          </span>
                        </div>
                      </div>

                      <RequestActions
                        request={request}
                        updatingId={updatingId}
                        updateStatus={updateStatus}
                      />
                    </article>
                  );
                })
              )}
            </section>

            {/* الكمبيوتر */}
            <section className="hidden overflow-hidden rounded-2xl border border-[#cfe0dc] bg-white shadow-sm lg:block">
              <div className="border-b border-[#e6efed] px-6 py-5">
                <h2 className="text-xl font-bold">
                  سجل طلبات العضوية
                </h2>

                <p className="mt-1 text-sm text-[#4a6470]">
                  عدد النتائج:{" "}
                  {filteredRequests.length}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px]">
                  <thead className="bg-[#f2f7f6] text-sm text-[#4a6470]">
                    <tr>
                      <th className="px-5 py-4 text-right">
                        الاسم
                      </th>

                      <th className="px-5 py-4 text-right">
                        البريد الإلكتروني
                      </th>

                      <th className="px-5 py-4 text-right">
                        رقم الجوال
                      </th>

                      <th className="px-5 py-4 text-right">
                        تاريخ الطلب
                      </th>

                      <th className="px-5 py-4 text-right">
                        الحالة
                      </th>

                      <th className="px-5 py-4 text-right">
                        الإجراءات
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRequests.length ===
                    0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-6 py-14 text-center text-[#4a6470]"
                        >
                          لا توجد طلبات مطابقة.
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map(
                        (request) => {
                          const arabicStatus =
                            getArabicStatus(
                              request.status
                            );

                          return (
                            <tr
                              key={request.id}
                              className="border-t border-[#e6efed] text-sm"
                            >
                              <td className="px-5 py-4 font-bold">
                                {
                                  request.full_name
                                }
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex items-center gap-2">
                                  <Mail
                                    size={14}
                                    className="text-[#4a6470]"
                                  />

                                  <span dir="ltr">
                                    {request.email}
                                  </span>
                                </div>
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex items-center gap-2">
                                  <Phone
                                    size={14}
                                    className="text-[#4a6470]"
                                  />

                                  <span dir="ltr">
                                    {request.phone}
                                  </span>
                                </div>
                              </td>

                              <td className="px-5 py-4">
                                {formatDate(
                                  request.created_at
                                )}
                              </td>

                              <td className="px-5 py-4">
                                <MembershipStatus
                                  value={
                                    arabicStatus
                                  }
                                />
                              </td>

                              <td className="px-5 py-4">
                                <RequestActions
                                  request={
                                    request
                                  }
                                  updatingId={
                                    updatingId
                                  }
                                  updateStatus={
                                    updateStatus
                                  }
                                />
                              </td>
                            </tr>
                          );
                        }
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function RequestActions({
  request,
  updatingId,
  updateStatus,
}: {
  request: MembershipRequest;
  updatingId: string | null;
  updateStatus: (
    id: string,
    status: DatabaseStatus
  ) => Promise<void>;
}) {
  const isUpdating =
    updatingId === request.id;

  return (
    <div className="mt-4 flex flex-wrap gap-2 lg:mt-0">
      <Link
        href={`/trainer/memberships/${request.id}`}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#cfe0dc] px-3 py-2 font-bold transition hover:bg-[#f2f7f6]"
      >
        <Eye size={15} />
        فتح الطلب
      </Link>

      {request.status === "pending" && (
        <>
          <button
            type="button"
            disabled={isUpdating}
            onClick={() =>
              updateStatus(
                request.id,
                "approved"
              )
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#eaf6ef] px-3 py-2 font-bold text-[#3d875f] disabled:opacity-50"
          >
            {isUpdating ? (
              <Loader2
                size={15}
                className="animate-spin"
              />
            ) : (
              <CheckCircle2 size={15} />
            )}

            قبول
          </button>

          <button
            type="button"
            disabled={isUpdating}
            onClick={() =>
              updateStatus(
                request.id,
                "rejected"
              )
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#fdecec] px-3 py-2 font-bold text-[#b94a4a] disabled:opacity-50"
          >
            <XCircle size={15} />
            رفض
          </button>
        </>
      )}

      {request.status === "approved" && (
        <button
          type="button"
          disabled={isUpdating}
          onClick={() =>
            updateStatus(
              request.id,
              "suspended"
            )
          }
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#d66b6b] px-3 py-2 font-bold text-[#b94a4a] disabled:opacity-50"
        >
          <UserRoundX size={15} />
          إيقاف
        </button>
      )}

      {request.status === "suspended" && (
        <button
          type="button"
          disabled={isUpdating}
          onClick={() =>
            updateStatus(
              request.id,
              "approved"
            )
          }
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#2a6670] px-3 py-2 font-bold text-[#2a6670] disabled:opacity-50"
        >
          <UserCheck size={15} />
          إعادة تفعيل
        </button>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#cfe0dc] bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
        <span className="text-xs leading-5 text-[#4a6470] sm:text-sm">
          {title}
        </span>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e3efec] text-[#2a6670] sm:h-11 sm:w-11">
          {icon}
        </span>
      </div>

      <div className="text-2xl font-bold sm:text-3xl">
        {value}
      </div>
    </div>
  );
}

function MembershipStatus({
  value,
}: {
  value: ArabicStatus;
}) {
  let className =
    "bg-[#e6efed] text-[#666]";

  if (value === "بانتظار القبول") {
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
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {value}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-[#cfe0dc] bg-white px-5 py-12 text-center text-[#4a6470] shadow-sm">
      لا توجد طلبات مطابقة.
    </div>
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

function formatDate(value: string) {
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
