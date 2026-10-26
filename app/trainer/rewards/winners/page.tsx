"use client";

import Link from "next/link";
import {
  ArrowRight,
  Download,
  FileSpreadsheet,
  Gift,
  Loader2,
  RefreshCw,
  Search,
  Trophy,
  UsersRound,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

type RewardDraw = {
  id: string;
  title: string;
  course_id: string | null;
  winners_count: number;
  total_eligible: number;
  prize_name: string | null;
  prize_amount: number | null;
  prize_unit: string | null;
  prize_notes: string | null;
  status: string;
  drawn_at: string | null;
  created_at: string;
};

type RewardEntry = {
  id: string;
  draw_id: string;
  trainee_id: string;
  training_record_number: string;
  points_at_entry: number;
  is_winner: boolean;
};

type Profile = {
  id: string;
  full_name: string | null;
  national_id: string | null;
  phone: string | null;
  email: string | null;
  birth_date: string | null;
  training_record_number: string | null;
};

type Course = {
  id: string;
  title: string;
  training_type: string | null;
};

type DrawGroup = {
  draw_id: string;
  group_id: string;
};

type CourseGroup = {
  id: string;
  name: string;
  group_number: number;
};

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

function formatDate(
  value: string | null
) {
  if (!value) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory-nu-latn",
      {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }
    ).format(
      new Date(value)
    );
  } catch {
    return value;
  }
}

function formatDateTime(
  value: string | null
) {
  if (!value) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory-nu-latn",
      {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }
    ).format(
      new Date(value)
    );
  } catch {
    return value;
  }
}

function trainingTypeLabel(
  value: string | null
) {
  if (
    value === "live_remote"
  ) {
    return "متزامن عن بُعد";
  }

  if (
    value === "asynchronous"
  ) {
    return "غير متزامن عن بُعد";
  }

  return value || "";
}

function escapeHtml(
  value:
    | string
    | number
    | null
    | undefined
) {
  return String(
    value ?? ""
  )
    .replace(
      /&/g,
      "&amp;"
    )
    .replace(
      /</g,
      "&lt;"
    )
    .replace(
      />/g,
      "&gt;"
    )
    .replace(
      /"/g,
      "&quot;"
    );
}

function safeFileName(
  value: string
) {
  return value
    .replace(
      /[\\/:*?"<>|]/g,
      "-"
    )
    .replace(
      /\s+/g,
      " "
    )
    .trim();
}

export default function RewardWinnersPage() {
  const [
    draws,
    setDraws,
  ] =
    useState<
      RewardDraw[]
    >([]);

  const [
    entries,
    setEntries,
  ] =
    useState<
      RewardEntry[]
    >([]);

  const [
    profiles,
    setProfiles,
  ] =
    useState<
      Profile[]
    >([]);

  const [
    courses,
    setCourses,
  ] =
    useState<
      Course[]
    >([]);

  const [
    drawGroups,
    setDrawGroups,
  ] =
    useState<
      DrawGroup[]
    >([]);

  const [
    courseGroups,
    setCourseGroups,
  ] =
    useState<
      CourseGroup[]
    >([]);

  const [
    search,
    setSearch,
  ] =
    useState("");

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    refreshing,
    setRefreshing,
  ] =
    useState(false);

  const [
    exportingId,
    setExportingId,
  ] =
    useState<string | null>(
      null
    );

  const [
    error,
    setError,
  ] =
    useState("");

  useEffect(() => {
    loadPage();
  }, []);

  async function loadPage(
    refresh = false
  ) {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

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
      !supabaseKey ||
      !accessToken
    ) {
      setError(
        "تعذر التحقق من جلسة الدخول."
      );

      setLoading(false);
      setRefreshing(false);

      return;
    }

    try {
      const headers = {
        apikey:
          supabaseKey,

        Authorization:
          `Bearer ${accessToken}`,
      };

      const [
        drawsResponse,
        entriesResponse,
        profilesResponse,
        coursesResponse,
        drawGroupsResponse,
        courseGroupsResponse,
      ] =
        await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/reward_draws?status=eq.completed&select=*&order=drawn_at.desc`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/reward_draw_entries?is_winner=eq.true&select=id,draw_id,trainee_id,training_record_number,points_at_entry,is_winner`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/profiles?role=eq.trainee&select=id,full_name,national_id,phone,email,birth_date,training_record_number`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/courses?select=id,title,training_type`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/reward_draw_groups?select=draw_id,group_id`,
            {
              headers,
              cache:
                "no-store",
            }
          ),

          fetch(
            `${supabaseUrl}/rest/v1/course_groups?select=id,name,group_number`,
            {
              headers,
              cache:
                "no-store",
            }
          ),
        ]);

      if (
        !drawsResponse.ok ||
        !entriesResponse.ok ||
        !profilesResponse.ok
      ) {
        throw new Error(
          "تعذر تحميل بيانات الفائزين."
        );
      }

      setDraws(
        await drawsResponse.json()
      );

      setEntries(
        await entriesResponse.json()
      );

      setProfiles(
        await profilesResponse.json()
      );

      if (
        coursesResponse.ok
      ) {
        setCourses(
          await coursesResponse.json()
        );
      }

      if (
        drawGroupsResponse.ok
      ) {
        setDrawGroups(
          await drawGroupsResponse.json()
        );
      }

      if (
        courseGroupsResponse.ok
      ) {
        setCourseGroups(
          await courseGroupsResponse.json()
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل سجل الفائزين."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function getDrawWinners(
    drawId: string
  ) {
    return entries.filter(
      (item) =>
        item.draw_id ===
        drawId &&
        item.is_winner
    );
  }

  function getCourse(
    courseId: string | null
  ) {
    return (
      courses.find(
        (course) =>
          course.id ===
          courseId
      ) ||
      null
    );
  }

  function getGroupNames(
    drawId: string
  ) {
    const groupIds =
      drawGroups
        .filter(
          (item) =>
            item.draw_id ===
            drawId
        )
        .map(
          (item) =>
            item.group_id
        );

    return courseGroups
      .filter(
        (group) =>
          groupIds.includes(
            group.id
          )
      )
      .map(
        (group) =>
          group.name
      );
  }

  const filteredDraws =
    useMemo(() => {
      const value =
        search
          .trim()
          .toLowerCase();

      if (!value) {
        return draws;
      }

      return draws.filter(
        (draw) => {
          const course =
            getCourse(
              draw.course_id
            );

          return (
            draw.title
              .toLowerCase()
              .includes(
                value
              ) ||
            (
              course?.title ||
              ""
            )
              .toLowerCase()
              .includes(
                value
              ) ||
            (
              draw.prize_name ||
              ""
            )
              .toLowerCase()
              .includes(
                value
              )
          );
        }
      );
    }, [
      draws,
      search,
      courses,
    ]);

  const totalWinners =
    useMemo(
      () =>
        entries.filter(
          (item) =>
            item.is_winner
        ).length,
      [entries]
    );

  function downloadExcel(
    draw: RewardDraw
  ) {
    const winners =
      getDrawWinners(
        draw.id
      );

    if (
      winners.length ===
      0
    ) {
      setError(
        "لا يوجد فائزون في هذا السحب."
      );

      return;
    }

    const course =
      getCourse(
        draw.course_id
      );

    const groups =
      getGroupNames(
        draw.id
      ).join("، ");

    setExportingId(
      draw.id
    );

    setError("");

    try {
      const rows =
        winners
          .map(
            (
              winner,
              index
            ) => {
              const profile =
                profiles.find(
                  (item) =>
                    item.id ===
                    winner.trainee_id
                );

              return `
                <tr>
                  <td>${index + 1}</td>

                  <td>${escapeHtml(
                    profile?.full_name
                  )}</td>

                  <td style="mso-number-format:'\\@';">
                    ${escapeHtml(
                      profile?.national_id
                    )}
                  </td>

                  <td style="mso-number-format:'\\@';">
                    ${escapeHtml(
                      profile?.phone
                    )}
                  </td>

                  <td>
                    ${escapeHtml(
                      profile?.email
                    )}
                  </td>

                  <td>
                    ${escapeHtml(
                      formatDate(
                        profile?.birth_date ||
                          null
                      )
                    )}
                  </td>

                  <td style="mso-number-format:'\\@';">
                    ${escapeHtml(
                      winner.training_record_number
                    )}
                  </td>

                  <td>
                    ${escapeHtml(
                      course?.title
                    )}
                  </td>

                  <td>
                    ${escapeHtml(
                      trainingTypeLabel(
                        course?.training_type ||
                          null
                      )
                    )}
                  </td>

                  <td>
                    ${escapeHtml(
                      groups
                    )}
                  </td>

                  <td>
                    ${escapeHtml(
                      draw.prize_name
                    )}
                  </td>

                  <td>
                    ${escapeHtml(
                      draw.prize_amount
                    )}
                  </td>

                  <td>
                    ${escapeHtml(
                      draw.prize_unit
                    )}
                  </td>

                  <td>
                    ${escapeHtml(
                      winner.points_at_entry
                    )}
                  </td>

                  <td>
                    ${escapeHtml(
                      formatDateTime(
                        draw.drawn_at
                      )
                    )}
                  </td>
                </tr>
              `;
            }
          )
          .join("");

      const html = `
        <!DOCTYPE html>

        <html
          xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40"
          dir="rtl"
        >
          <head>
            <meta charset="UTF-8" />

            <style>
              body {
                font-family: Arial, sans-serif;
                direction: rtl;
              }

              table {
                border-collapse: collapse;
                width: 100%;
              }

              th,
              td {
                border: 1px solid #b8b8b8;
                padding: 7px;
                text-align: right;
              }

              th {
                background: #102f4c;
                color: white;
              }

              .title {
                background: #f2e7d5;
                color: #102f4c;
                font-size: 16px;
                font-weight: bold;
              }

              .info {
                background: #faf8f4;
                font-weight: bold;
              }
            </style>
          </head>

          <body>
            <table>
              <tr>
                <td
                  colspan="15"
                  class="title"
                >
                  كشف الفائزين - ${escapeHtml(
                    draw.title
                  )}
                </td>
              </tr>

              <tr>
                <td
                  colspan="2"
                  class="info"
                >
                  البرنامج
                </td>

                <td
                  colspan="4"
                >
                  ${escapeHtml(
                    course?.title
                  )}
                </td>

                <td
                  colspan="2"
                  class="info"
                >
                  الجائزة
                </td>

                <td
                  colspan="3"
                >
                  ${escapeHtml(
                    draw.prize_name
                  )}
                </td>

                <td
                  colspan="2"
                  class="info"
                >
                  عدد الفائزين
                </td>

                <td
                  colspan="2"
                >
                  ${winners.length}
                </td>
              </tr>

              <tr>
                <td
                  colspan="2"
                  class="info"
                >
                  المجموعات
                </td>

                <td
                  colspan="13"
                >
                  ${escapeHtml(
                    groups
                  )}
                </td>
              </tr>

              <tr>
                <th>م</th>
                <th>الاسم</th>
                <th>رقم الهوية</th>
                <th>الجوال</th>
                <th>البريد الإلكتروني</th>
                <th>تاريخ الميلاد</th>
                <th>رقم السجل التدريبي</th>
                <th>اسم البرنامج</th>
                <th>نوع التدريب</th>
                <th>المجموعات</th>
                <th>الجائزة</th>
                <th>القيمة</th>
                <th>الوحدة</th>
                <th>النقاط وقت السحب</th>
                <th>تاريخ السحب</th>
              </tr>

              ${rows}
            </table>
          </body>
        </html>
      `;

      const blob =
        new Blob(
          [
            "\ufeff",
            html,
          ],
          {
            type:
              "application/vnd.ms-excel;charset=utf-8",
          }
        );

      const url =
        URL.createObjectURL(
          blob
        );

      const link =
        document.createElement(
          "a"
        );

      link.href =
        url;

      link.download =
        `${safeFileName(
          `الفائزون - ${draw.title}`
        )}.xls`;

      document.body.appendChild(
        link
      );

      link.click();

      document.body.removeChild(
        link
      );

      URL.revokeObjectURL(
        url
      );
    } finally {
      setExportingId(
        null
      );
    }
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f8f5ef]"
      >
        <div className="text-center text-[#102f4c]">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل سجل الفائزين...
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
      <div className="mx-auto max-w-[1400px] px-4 py-7 sm:px-6 lg:px-10">
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              href="/trainer/rewards"
              className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
            >
              <ArrowRight
                size={16}
              />

              العودة إلى النقاط والمكافآت
            </Link>

            <p className="text-sm font-bold text-[#b88739]">
              السحوبات والمكافآت
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              سجل الفائزين
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#758397]">
              جميع السحوبات المكتملة والفائزين بها، مع إمكانية تحميل ملف Excel مستقل لكل سحب.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              loadPage(
                true
              )
            }
            disabled={
              refreshing
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#ded5c7] bg-white px-4 py-3 text-sm font-bold shadow-sm disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

            تحديث
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            icon={
              <Gift
                size={21}
              />
            }
            label="السحوبات المكتملة"
            value={String(
              draws.length
            )}
          />

          <StatCard
            icon={
              <Trophy
                size={21}
              />
            }
            label="إجمالي الفائزين"
            value={String(
              totalWinners
            )}
          />

          <StatCard
            icon={
              <FileSpreadsheet
                size={21}
              />
            }
            label="التصدير"
            value="Excel"
          />
        </div>

        <div className="mb-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm">
          <div className="relative">
            <Search
              size={19}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9aa3af]"
            />

            <input
              value={
                search
              }
              onChange={(
                event
              ) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="ابحثي باسم السحب أو البرنامج أو الجائزة..."
              className="w-full rounded-2xl border border-[#e8dfd2] bg-[#faf9f7] py-3.5 pr-12 pl-4 outline-none focus:border-[#b88739]"
            />
          </div>
        </div>

        {filteredDraws.length ===
        0 ? (
          <div className="rounded-3xl border border-dashed border-[#d9c7aa] bg-white p-10 text-center">
            <Trophy
              size={46}
              className="mx-auto text-[#b88739]"
            />

            <h2 className="mt-4 text-xl font-bold">
              لا توجد سحوبات مكتملة
            </h2>

            <p className="mt-2 text-sm text-[#758397]">
              ستظهر هنا السحوبات بعد تنفيذها.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 xl:grid-cols-2">
            {filteredDraws.map(
              (
                draw
              ) => {
                const winners =
                  getDrawWinners(
                    draw.id
                  );

                const course =
                  getCourse(
                    draw.course_id
                  );

                const groups =
                  getGroupNames(
                    draw.id
                  );

                return (
                  <article
                    key={
                      draw.id
                    }
                    className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                          تم السحب
                        </span>

                        <h2 className="mt-3 text-xl font-bold">
                          {
                            draw.title
                          }
                        </h2>

                        <p className="mt-2 text-sm text-[#758397]">
                          {
                            course?.title
                          }
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#fff8e7] px-5 py-3 text-center">
                        <p className="text-xs text-[#806b40]">
                          الفائزون
                        </p>

                        <p className="mt-1 text-3xl font-bold text-[#a8752e]">
                          {
                            winners.length
                          }
                        </p>
                      </div>
                    </div>

                    {groups.length >
                      0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {groups.map(
                          (
                            group
                          ) => (
                            <span
                              key={
                                group
                              }
                              className="rounded-full bg-[#f4efe7] px-3 py-1 text-xs font-bold text-[#80643a]"
                            >
                              {
                                group
                              }
                            </span>
                          )
                        )}
                      </div>
                    )}

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      <InfoBox
                        label="الجائزة"
                        value={
                          draw.prize_name ||
                          "—"
                        }
                      />

                      <InfoBox
                        label="قيمة الجائزة"
                        value={
                          draw.prize_amount !==
                          null
                            ? `${draw.prize_amount} ${
                                draw.prize_unit ||
                                ""
                              }`
                            : "غير مالية"
                        }
                      />

                      <InfoBox
                        label="تاريخ السحب"
                        value={formatDateTime(
                          draw.drawn_at
                        )}
                      />

                      <InfoBox
                        label="عدد المشاركين"
                        value={String(
                          draw.total_eligible
                        )}
                      />
                    </div>

                    <div className="mt-5">
                      <p className="mb-3 text-xs font-bold text-[#758397]">
                        أرقام السجلات الفائزة
                      </p>

                      <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto">
                        {winners.map(
                          (
                            winner
                          ) => (
                            <span
                              key={
                                winner.id
                              }
                              className="rounded-xl bg-[#102f4c] px-3 py-2 text-xs font-bold text-white"
                            >
                              {
                                winner.training_record_number
                              }
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        downloadExcel(
                          draw
                        )
                      }
                      disabled={
                        winners.length ===
                          0 ||
                        exportingId ===
                          draw.id
                      }
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-5 py-4 font-bold text-white disabled:opacity-40"
                    >
                      {exportingId ===
                      draw.id ? (
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />
                      ) : (
                        <Download
                          size={18}
                        />
                      )}

                      تحميل الفائزين Excel
                    </button>
                  </article>
                );
              }
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </div>

      <p className="mt-4 text-xs text-[#758397]">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold">
        {value}
      </p>
    </div>
  );
}

function InfoBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-4">
      <p className="text-xs text-[#758397]">
        {label}
      </p>

      <p className="mt-2 text-sm font-bold">
        {value}
      </p>
    </div>
  );
}
