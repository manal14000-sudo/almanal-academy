"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Loader2,
  LockKeyhole,
  PlayCircle,
  RefreshCw,
  Unlock,
  UsersRound,
} from "lucide-react";
import { useParams } from "next/navigation";

type Course = {
  id: string;
  title: string;
};

type PackageRow = {
  id: string;
  name: string;
  includes_recordings: boolean | null;
  includes_materials: boolean | null;
};

type RegistrationRow = {
  id: string;
  trainee_id: string;
  package_id: string | null;
  registration_status: string | null;
  payment_status: string | null;
  created_at: string | null;
  recordings_unlocked: boolean | null;
  materials_unlocked: boolean | null;
};

type Person = {
  id: string;
  full_name: string | null;
  email: string | null;
};

type Audience = "first" | "package" | "all";
type Action = "open" | "close";

function getAccessToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function formatDate(value: string | null) {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("ar-SA", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return "—";
  }
}

export default function CourseAccessPage() {
  const params = useParams();
  const courseId = String(params.id || "");

  const [course, setCourse] = useState<Course | null>(null);
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [rows, setRows] = useState<RegistrationRow[]>([]);
  const [people, setPeople] = useState<Record<string, Person>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [openRecordings, setOpenRecordings] = useState(true);
  const [openMaterials, setOpenMaterials] = useState(false);
  const [audience, setAudience] = useState<Audience>("first");
  const [count, setCount] = useState("50");
  const [packageId, setPackageId] = useState("");
  const [paidOnly, setPaidOnly] = useState(true);
  const [action, setAction] = useState<Action>("open");
  const [confirming, setConfirming] = useState(false);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const authHeaders = useCallback(() => {
    const token = getAccessToken();
    if (!supabaseKey || !token) return null;
    return {
      apikey: supabaseKey,
      Authorization: `Bearer ${token}`,
    };
  }, [supabaseKey]);

  const load = useCallback(async () => {
    const headers = authHeaders();

    if (!supabaseUrl || !headers) {
      window.location.href = "/login";
      return;
    }

    setLoading(true);
    setError("");

    try {
      const enc = encodeURIComponent(courseId);

      const [courseRes, packagesRes, regsRes] = await Promise.all([
        fetch(`${supabaseUrl}/rest/v1/courses?id=eq.${enc}&select=id,title&limit=1`, {
          headers,
          cache: "no-store",
        }),
        fetch(
          `${supabaseUrl}/rest/v1/course_packages?course_id=eq.${enc}&select=id,name,includes_recordings,includes_materials&order=sort_order.asc`,
          { headers, cache: "no-store" }
        ),
        fetch(
          `${supabaseUrl}/rest/v1/course_registrations?course_id=eq.${enc}&select=id,trainee_id,package_id,registration_status,payment_status,created_at,recordings_unlocked,materials_unlocked&order=created_at.asc`,
          { headers, cache: "no-store" }
        ),
      ]);

      if (courseRes.status === 401 || regsRes.status === 401) {
        throw new Error("انتهت جلسة تسجيل الدخول. يُرجى تسجيل الدخول مرة أخرى.");
      }

      if (!courseRes.ok || !regsRes.ok) {
        throw new Error("تعذر تحميل بيانات البرنامج أو المسجلات.");
      }

      const courseRows: Course[] = await courseRes.json();
      const packageRows: PackageRow[] = packagesRes.ok
        ? await packagesRes.json()
        : [];
      const regRows: RegistrationRow[] = await regsRes.json();

      setCourse(courseRows[0] || null);
      setPackages(packageRows);
      setRows(regRows);

      if (regRows.length) {
        const ids = Array.from(new Set(regRows.map((r) => r.trainee_id)))
          .map((id) => `"${id}"`)
          .join(",");

        const peopleRes = await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=in.(${encodeURIComponent(
            ids
          )})&select=id,full_name,email`,
          { headers, cache: "no-store" }
        );

        if (peopleRes.ok) {
          const list: Person[] = await peopleRes.json();
          const map: Record<string, Person> = {};
          list.forEach((p) => {
            map[p.id] = p;
          });
          setPeople(map);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء التحميل.");
    } finally {
      setLoading(false);
    }
  }, [authHeaders, courseId, supabaseUrl]);

  useEffect(() => {
    load();
  }, [load]);

  const packageName = useCallback(
    (id: string | null) =>
      packages.find((p) => p.id === id)?.name || "بدون باقة",
    [packages]
  );

  /* المسجلات المؤهلة (غير الملغاة والمرفوضة) مرتبة حسب وقت التسجيل */
  const eligible = useMemo(
    () =>
      rows.filter((r) => {
        if (
          r.registration_status === "cancelled" ||
          r.registration_status === "rejected"
        ) {
          return false;
        }
        if (
          paidOnly &&
          !(r.registration_status === "approved" && r.payment_status === "paid")
        ) {
          return false;
        }
        return true;
      }),
    [rows, paidOnly]
  );

  const targets = useMemo(() => {
    if (audience === "all") return eligible;

    if (audience === "package") {
      return packageId
        ? eligible.filter((r) => r.package_id === packageId)
        : [];
    }

    const n = Math.max(0, Math.floor(Number(count) || 0));
    const base = packageId
      ? eligible.filter((r) => r.package_id === packageId)
      : eligible;

    return base.slice(0, n);
  }, [audience, eligible, packageId, count]);

  const rankInEligible = useMemo(() => {
    const map: Record<string, number> = {};
    eligible.forEach((r, i) => {
      map[r.id] = i + 1;
    });
    return map;
  }, [eligible]);

  const nothingChosen = !openRecordings && !openMaterials;

  async function patchRows(ids: string[], body: Record<string, boolean>) {
    const headers = authHeaders();

    if (!supabaseUrl || !headers) {
      window.location.href = "/login";
      return false;
    }

    /* نقسم الطلبات إلى دفعات صغيرة */
    for (let i = 0; i < ids.length; i += 40) {
      const chunk = ids.slice(i, i + 40);
      const list = chunk.map((id) => `"${id}"`).join(",");

      const res = await fetch(
        `${supabaseUrl}/rest/v1/course_registrations?course_id=eq.${encodeURIComponent(
          courseId
        )}&id=in.(${encodeURIComponent(list)})`,
        {
          method: "PATCH",
          headers: {
            ...headers,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) {
        const result = await res.json().catch(() => null);
        throw new Error(result?.message || "تعذر حفظ التغيير.");
      }
    }

    return true;
  }

  async function applyBulk() {
    if (!targets.length || nothingChosen) return;

    setBusy(true);
    setMessage("");
    setError("");

    try {
      const value = action === "open";
      const body: Record<string, boolean> = {};
      if (openRecordings) body.recordings_unlocked = value;
      if (openMaterials) body.materials_unlocked = value;

      await patchRows(
        targets.map((r) => r.id),
        body
      );

      setMessage(
        `${value ? "تم فتح" : "تم إغلاق"} ${
          [
            openRecordings ? "التسجيلات" : "",
            openMaterials ? "الحقيبة التدريبية" : "",
          ]
            .filter(Boolean)
            .join(" و")
        } لعدد ${targets.length} متدربة.`
      );

      setConfirming(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleOne(
    row: RegistrationRow,
    field: "recordings_unlocked" | "materials_unlocked"
  ) {
    setBusy(true);
    setMessage("");
    setError("");

    try {
      await patchRows([row.id], { [field]: !row[field] });
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, [field]: !row[field] } : r))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ.");
    } finally {
      setBusy(false);
    }
  }

  const unlockedRecordings = rows.filter((r) => r.recordings_unlocked).length;
  const unlockedMaterials = rows.filter((r) => r.materials_unlocked).length;

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f2f7f6] text-[#1d3540]"
      >
        <div className="flex items-center gap-3 font-bold">
          <Loader2 className="animate-spin" size={22} />
          جاري التحميل...
        </div>
      </main>
    );
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#f2f7f6] text-[#1d3540]">
      <div className="mx-auto max-w-[1100px] px-4 py-7 sm:px-6">
        <Link
          href={`/trainer/courses/${courseId}/manage`}
          className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
        >
          <ArrowRight size={16} />
          العودة إلى إدارة البرنامج
        </Link>

        <h1 className="text-3xl font-bold">فتح المحتوى للمتدربات</h1>
        <p className="mt-2 text-sm leading-7 text-[#4a6470]">
          {course?.title ? `برنامج «${course.title}» فقط. ` : ""}
          أي فتح أو إغلاق هنا يخص متدربات هذا البرنامج وحده، ولا يمس بقية البرامج.
        </p>

        {error && (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-600">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-5 flex items-center gap-2 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-bold text-green-700">
            <CheckCircle2 size={18} />
            {message}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-[#cfe0dc] bg-white p-5">
            <div className="flex items-center gap-2 text-sm text-[#4a6470]">
              <UsersRound size={17} /> إجمالي المسجلات
            </div>
            <p className="mt-2 text-3xl font-bold">{rows.length}</p>
          </div>
          <div className="rounded-3xl border border-[#cfe0dc] bg-white p-5">
            <div className="flex items-center gap-2 text-sm text-[#4a6470]">
              <PlayCircle size={17} /> فُتحت لهن التسجيلات
            </div>
            <p className="mt-2 text-3xl font-bold">{unlockedRecordings}</p>
          </div>
          <div className="rounded-3xl border border-[#cfe0dc] bg-white p-5">
            <div className="flex items-center gap-2 text-sm text-[#4a6470]">
              <BookOpen size={17} /> فُتحت لهن الحقيبة
            </div>
            <p className="mt-2 text-3xl font-bold">{unlockedMaterials}</p>
          </div>
        </div>

        <section className="mt-6 rounded-3xl border border-[#cfe0dc] bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold">فتح أو إغلاق دفعة واحدة</h2>

          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-bold">1) ماذا تريدين؟</p>
              <div className="flex gap-2">
                {(["open", "close"] as Action[]).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => {
                      setAction(a);
                      setConfirming(false);
                    }}
                    className={`flex-1 rounded-xl border px-4 py-3 text-sm font-bold ${
                      action === a
                        ? "border-[#1d3540] bg-[#1d3540] text-white"
                        : "border-[#cfe0dc] bg-white text-[#2a6670]"
                    }`}
                  >
                    {a === "open" ? "فتح" : "إغلاق"}
                  </button>
                ))}
              </div>

              <p className="mb-3 mt-5 text-sm font-bold">2) على ماذا؟</p>
              <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={openRecordings}
                  onChange={(e) => {
                    setOpenRecordings(e.target.checked);
                    setConfirming(false);
                  }}
                  className="h-4 w-4 accent-[#2a6670]"
                />
                تسجيلات اللقاءات
              </label>
              <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={openMaterials}
                  onChange={(e) => {
                    setOpenMaterials(e.target.checked);
                    setConfirming(false);
                  }}
                  className="h-4 w-4 accent-[#2a6670]"
                />
                الحقيبة التدريبية (الملفات المخصصة لباقات معينة)
              </label>
            </div>

            <div>
              <p className="mb-3 text-sm font-bold">3) لمن؟</p>
              <div className="space-y-2">
                {(
                  [
                    ["first", "لأول عدد من المسجلات"],
                    ["package", "لكل مشتركات باقة معينة"],
                    ["all", "لكل مسجلات هذا البرنامج"],
                  ] as [Audience, string][]
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center gap-3 text-sm"
                  >
                    <input
                      type="radio"
                      name="audience"
                      checked={audience === key}
                      onChange={() => {
                        setAudience(key);
                        setConfirming(false);
                      }}
                      className="h-4 w-4 accent-[#2a6670]"
                    />
                    {label}
                  </label>
                ))}
              </div>

              {audience === "first" && (
                <div className="mt-4">
                  <label className="mb-1 block text-xs font-bold text-[#4a6470]">
                    العدد
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={count}
                    onChange={(e) => {
                      setCount(e.target.value);
                      setConfirming(false);
                    }}
                    className="w-full rounded-xl border border-[#e5d9c6] bg-[#fbf9f5] px-4 py-3 text-sm outline-none"
                  />
                </div>
              )}

              {(audience === "first" || audience === "package") && (
                <div className="mt-4">
                  <label className="mb-1 block text-xs font-bold text-[#4a6470]">
                    {audience === "first"
                      ? "من أي باقة؟ (اختياري)"
                      : "اختيار الباقة"}
                  </label>
                  <select
                    value={packageId}
                    onChange={(e) => {
                      setPackageId(e.target.value);
                      setConfirming(false);
                    }}
                    className="w-full rounded-xl border border-[#e5d9c6] bg-[#fbf9f5] px-4 py-3 text-sm outline-none"
                  >
                    <option value="">
                      {audience === "first" ? "كل الباقات" : "— اختيار —"}
                    </option>
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={paidOnly}
                  onChange={(e) => {
                    setPaidOnly(e.target.checked);
                    setConfirming(false);
                  }}
                  className="h-4 w-4 accent-[#2a6670]"
                />
                احتساب المعتمدات والمسددات فقط (حسب ترتيب وقت التسجيل)
              </label>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-[#f2f7f6] p-4 text-sm leading-7">
            {nothingChosen ? (
              "اختيار التسجيلات أو الحقيبة أولًا."
            ) : audience === "package" && !packageId ? (
              "اختيار الباقة أولًا."
            ) : (
              <>
                سيتم{" "}
                <b>{action === "open" ? "فتح" : "إغلاق"}</b>{" "}
                {[
                  openRecordings ? "التسجيلات" : "",
                  openMaterials ? "الحقيبة التدريبية" : "",
                ]
                  .filter(Boolean)
                  .join(" و")}{" "}
                لعدد <b>{targets.length}</b> متدربة في هذا البرنامج.
              </>
            )}
          </div>

          {!confirming ? (
            <button
              type="button"
              disabled={busy || !targets.length || nothingChosen}
              onClick={() => setConfirming(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1d3540] px-5 py-3 text-sm font-bold text-white disabled:opacity-40"
            >
              {action === "open" ? <Unlock size={17} /> : <LockKeyhole size={17} />}
              تنفيذ
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#cfe0dc] bg-[#fbf3e4] p-4 text-sm">
              <span className="font-bold">
                تأكيد: {action === "open" ? "فتح" : "إغلاق"} لعدد{" "}
                {targets.length} متدربة؟
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={applyBulk}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1d3540] px-4 py-2 font-bold text-white disabled:opacity-50"
              >
                {busy && <Loader2 className="animate-spin" size={15} />}
                نعم، يُرجى تنفيذ
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-xl border border-[#cfe0dc] bg-white px-4 py-2 font-bold text-[#2a6670]"
              >
                إلغاء
              </button>
            </div>
          )}
        </section>

        <section className="mt-6 rounded-3xl border border-[#cfe0dc] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">المسجلات ({rows.length})</h2>
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#2a6670]"
            >
              <RefreshCw size={15} />
              تحديث
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-right text-sm">
              <thead>
                <tr className="border-b border-[#cfe0dc] text-xs text-[#4a6470]">
                  <th className="py-3">الترتيب</th>
                  <th>المتدربة</th>
                  <th>الباقة</th>
                  <th>التسجيل</th>
                  <th>التسجيلات</th>
                  <th>الحقيبة</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#4a6470]">
                      لا توجد مسجلات في هذا البرنامج بعد.
                    </td>
                  </tr>
                )}
                {rows.map((r) => {
                  const person = people[r.trainee_id];
                  return (
                    <tr key={r.id} className="border-b border-[#f3ebdd]">
                      <td className="py-3 font-bold">
                        {rankInEligible[r.id] ?? "—"}
                      </td>
                      <td>
                        <div className="font-bold">
                          {person?.full_name || "—"}
                        </div>
                        <div className="text-xs text-[#4a6470]">
                          {person?.email || ""}
                        </div>
                      </td>
                      <td>{packageName(r.package_id)}</td>
                      <td className="text-xs text-[#4a6470]">
                        {formatDate(r.created_at)}
                      </td>
                      {(
                        ["recordings_unlocked", "materials_unlocked"] as const
                      ).map((field) => (
                        <td key={field}>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => toggleOne(r, field)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                              r[field]
                                ? "bg-green-50 text-green-700"
                                : "bg-[#f5f6f7] text-[#4a6470]"
                            }`}
                          >
                            {r[field] ? (
                              <Unlock size={13} />
                            ) : (
                              <LockKeyhole size={13} />
                            )}
                            {r[field] ? "مفتوحة" : "مغلقة"}
                          </button>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs leading-6 text-[#4a6470]">
            ملاحظة: المتدربة تشاهد التسجيلات إذا كانت باقتها تشمل التسجيلات، أو إذا فتحتِها لها هنا. والترتيب يُحسب حسب وقت التسجيل ضمن المسجلات المؤهلة.
          </p>
        </section>
      </div>
    </main>
  );
}
