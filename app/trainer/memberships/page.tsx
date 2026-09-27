"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Eye,
  Mail,
  Phone,
  Search,
  UserCheck,
  UserRoundX,
  Users,
  XCircle,
} from "lucide-react";

type MembershipRequest = {
  id: number;
  name: string;
  email: string;
  phone: string;
  requestDate: string;
  status: "بانتظار القبول" | "مقبول" | "مرفوض" | "موقوف";
};

const requests: MembershipRequest[] = [
  {
    id: 1,
    name: "سارة محمد العتيبي",
    email: "sara@example.com",
    phone: "0551234567",
    requestDate: "27 سبتمبر 2026",
    status: "بانتظار القبول",
  },
  {
    id: 2,
    name: "نورة أحمد القحطاني",
    email: "noura@example.com",
    phone: "0509876543",
    requestDate: "26 سبتمبر 2026",
    status: "مقبول",
  },
  {
    id: 3,
    name: "محمد عبدالله الشهري",
    email: "mohammed@example.com",
    phone: "0535554321",
    requestDate: "25 سبتمبر 2026",
    status: "بانتظار القبول",
  },
  {
    id: 4,
    name: "ريم عبدالله الزهراني",
    email: "reem@example.com",
    phone: "0567890123",
    requestDate: "24 سبتمبر 2026",
    status: "مرفوض",
  },
  {
    id: 5,
    name: "خالد محمد الحربي",
    email: "khaled@example.com",
    phone: "0533332211",
    requestDate: "23 سبتمبر 2026",
    status: "موقوف",
  },
];

export default function MembershipsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("الكل");

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesSearch =
        request.name.includes(search) ||
        request.email.includes(search) ||
        request.phone.includes(search);

      const matchesStatus =
        status === "الكل" || request.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] text-[#102f4c]">
      <div className="mx-auto max-w-[1500px] px-5 py-8 lg:px-10">
        {/* رأس الصفحة */}
        <div className="mb-8">
          <Link
            href="/trainer"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight size={16} />
            العودة إلى لوحة المدرب
          </Link>

          <h1 className="text-3xl font-bold lg:text-4xl">
            طلبات العضوية
          </h1>

          <p className="mt-2 text-[#758397]">
            مراجعة طلبات العضوية وقبول أو رفض أو إيقاف الحسابات.
          </p>
        </div>

        {/* الإحصائيات */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="بانتظار القبول"
            value="2"
            icon={<Clock3 size={22} />}
          />

          <StatCard
            title="الطلبات المقبولة"
            value="1"
            icon={<UserCheck size={22} />}
          />

          <StatCard
            title="الطلبات المرفوضة"
            value="1"
            icon={<XCircle size={22} />}
          />

          <StatCard
            title="العضويات الموقوفة"
            value="1"
            icon={<UserRoundX size={22} />}
          />
        </section>

        {/* البحث والفلترة */}
        <section className="mb-7 rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
          <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
            <div className="relative">
              <Search
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث بالاسم أو البريد أو رقم الجوال..."
                className="input-style pr-12"
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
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

        {/* جدول الطلبات */}
        <section className="overflow-hidden rounded-2xl border border-[#eee3d3] bg-white shadow-sm">
          <div className="border-b border-[#eee8df] px-6 py-5">
            <h2 className="text-xl font-bold">سجل طلبات العضوية</h2>

            <p className="mt-1 text-sm text-[#7c8898]">
              عدد النتائج: {filteredRequests.length}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead className="bg-[#faf8f4] text-sm text-[#637286]">
                <tr>
                  <th className="px-5 py-4 text-right">الاسم</th>
                  <th className="px-5 py-4 text-right">البريد الإلكتروني</th>
                  <th className="px-5 py-4 text-right">رقم الجوال</th>
                  <th className="px-5 py-4 text-right">تاريخ الطلب</th>
                  <th className="px-5 py-4 text-right">الحالة</th>
                  <th className="px-5 py-4 text-right">الإجراءات</th>
                </tr>
              </thead>

              <tbody>
                {filteredRequests.map((request) => (
                  <tr
                    key={request.id}
                    className="border-t border-[#f0ebe3] text-sm"
                  >
                    <td className="px-5 py-4 font-bold">
                      {request.name}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Mail size={14} className="text-[#8a96a5]" />
                        {request.email}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-[#8a96a5]" />
                        {request.phone}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {request.requestDate}
                    </td>

                    <td className="px-5 py-4">
                      <MembershipStatus value={request.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/trainer/memberships/${request.id}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#ded5c7] px-3 py-2 font-bold transition hover:bg-[#faf7f1]"
                        >
                          <Eye size={15} />
                          فتح الطلب
                        </Link>

                        {request.status === "بانتظار القبول" && (
                          <>
                            <button
                              type="button"
                              className="inline-flex items-center gap-2 rounded-lg bg-[#eaf6ef] px-3 py-2 font-bold text-[#3d875f]"
                            >
                              <CheckCircle2 size={15} />
                              قبول
                            </button>

                            <button
                              type="button"
                              className="inline-flex items-center gap-2 rounded-lg bg-[#fdecec] px-3 py-2 font-bold text-[#b94a4a]"
                            >
                              <XCircle size={15} />
                              رفض
                            </button>
                          </>
                        )}

                        {request.status === "مقبول" && (
                          <button
                            type="button"
                            className="rounded-lg border border-[#d66b6b] px-3 py-2 font-bold text-[#b94a4a]"
                          >
                            إيقاف
                          </button>
                        )}

                        {request.status === "موقوف" && (
                          <button
                            type="button"
                            className="rounded-lg border border-[#b88739] px-3 py-2 font-bold text-[#9d6d2a]"
                          >
                            إعادة تفعيل
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eee5d8] bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-[#728196]">{title}</span>

        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>
      </div>

      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}

function MembershipStatus({
  value,
}: {
  value: MembershipRequest["status"];
}) {
  let className = "bg-[#f1f1f1] text-[#666]";

  if (value === "بانتظار القبول") {
    className = "bg-[#fff4df] text-[#ad772c]";
  }

  if (value === "مقبول") {
    className = "bg-[#eaf6ef] text-[#3d875f]";
  }

  if (value === "مرفوض") {
    className = "bg-[#fdecec] text-[#b94a4a]";
  }

  if (value === "موقوف") {
    className = "bg-[#eef0f3] text-[#5e6773]";
  }

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
      {value}
    </span>
  );
}