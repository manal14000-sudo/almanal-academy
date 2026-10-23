"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  ImageIcon,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  MonitorPlay,
  Users,
  Video,
} from "lucide-react";

type TrainingType =
  | "live_remote"
  | "in_person"
  | "asynchronous";

type Course = {
  id: string;
  title: string;
  category: string | null;
  short_description: string | null;
  description: string | null;

  training_type: TrainingType;

  price: number | string | null;
  seats: number | null;

  image_url: string | null;

  provider_name: string | null;
  accreditation_number: string | null;

  objectives: string | null;
  target_audience: string | null;
  course_topics: string | null;

  training_hours: number | string | null;
  training_days: number | null;

  meeting_url: string | null;

  certificate_enabled: boolean;
  certificate_issuer: string | null;
  certificate_notes: string | null;

  allow_recordings: boolean;
  allow_materials: boolean;

  contact_whatsapp: string | null;
  contact_email: string | null;

  registration_open: boolean;
  is_visible: boolean;

  status: "draft" | "published" | "archived";

  start_at: string | null;
  end_at: string | null;

  brochure_url: string | null;
  brochure_type: "image" | "pdf" | null;
  brochure_download_allowed: boolean;
};

function formatDate(value: string | null) {
  if (!value) {
    return "غير محدد";
  }

  try {
    return new Intl.DateTimeFormat(
      "ar-SA-u-ca-gregory-nu-latn",
      {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    ).format(new Date(value));
  } catch {
    return "غير محدد";
  }
}

function formatTime(value: string | null) {
  if (!value) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat("ar-SA", {
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

function getTrainingTypeLabel(
  type: TrainingType
) {
  if (type === "live_remote") {
    return "عن بُعد مباشر";
  }

  if (type === "in_person") {
    return "حضوري";
  }

  return "غير متزامن";
}

function getTrainingTypeIcon(
  type: TrainingType
) {
  if (type === "live_remote") {
    return Video;
  }

  if (type === "in_person") {
    return MapPin;
  }

  return MonitorPlay;
}

function formatPrice(
  value: number | string | null
) {
  const price = Number(value || 0);

  if (price === 0) {
    return "مجانية";
  }

  return `${price.toLocaleString("en-US")} ر.س`;
}

function splitText(value: string | null) {
  if (!value) {
    return [];
  }

  return value
    .split(/\n|،|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function CourseDetailsPage() {
  const params = useParams();

  const rawId = Array.isArray(params?.id)
    ? params.id[0]
    : params?.id;

  const courseId = String(rawId || "");

  const [course, setCourse] =
    useState<Course | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (!courseId) {
      return;
    }

    loadCourse();
  }, [courseId]);

  async function loadCourse() {
    setLoading(true);
    setError("");

    const supabaseUrl =
      process.env
        .NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env
        .NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (
      !supabaseUrl ||
      !supabaseKey
    ) {
      setError(
        "تعذر الاتصال بالمنصة."
      );

      setLoading(false);
      return;
    }

    try {
      const response =
        await fetch(
          `${supabaseUrl}/rest/v1/courses?id=eq.${encodeURIComponent(
            courseId
          )}&status=eq.published&is_visible=eq.true&select=*&limit=1`,
          {
            headers: {
              apikey:
                supabaseKey,

              Authorization:
                `Bearer ${supabaseKey}`,
            },

            cache:
              "no-store",
          }
        );

      if (!response.ok) {
        throw new Error(
          "تعذر تحميل تفاصيل الدورة."
        );
      }

      const data: Course[] =
        await response.json();

      if (!data.length) {
        throw new Error(
          "هذه الدورة غير متاحة للعرض حاليًا."
        );
      }

      setCourse(data[0]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل الدورة."
      );
    } finally {
      setLoading(false);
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
            size={38}
            className="mx-auto animate-spin text-[#b88739]"
          />

          <p className="mt-4 font-bold">
            جاري تحميل تفاصيل الدورة...
          </p>
        </div>
      </main>
    );
  }

  if (
    error ||
    !course
  ) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f8f5ef] px-4"
      >
        <div className="w-full max-w-xl rounded-3xl border border-[#eee3d3] bg-white p-8 text-center shadow-sm">
          <BookOpen
            size={48}
            className="mx-auto text-[#b88739]"
          />

          <h1 className="mt-5 text-2xl font-bold text-[#102f4c]">
            تعذر عرض الدورة
          </h1>

          <p className="mt-3 leading-7 text-[#758397]">
            {error ||
              "الدورة غير متاحة حاليًا."}
          </p>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-6 py-3 font-bold text-white"
          >
            <ArrowRight
              size={17}
            />

            العودة للرئيسية
          </Link>
        </div>
      </main>
    );
  }

  const TrainingIcon =
    getTrainingTypeIcon(
      course.training_type
    );

  const objectives =
    splitText(
      course.objectives
    );

  const topics =
    splitText(
      course.course_topics
    );

  const audience =
    splitText(
      course.target_audience
    );

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      {/* الرأس */}
      <header className="border-b border-[#eadfce] bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="flex items-center gap-3"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#b88739] text-white">
              <BookOpen
                size={25}
              />
            </span>

            <span>
              <span className="block text-lg font-bold">
                أكاديمية المنال
              </span>

              <span className="text-xs text-[#a77936]">
                للتدريب والتطوير
              </span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight
              size={16}
            />

            العودة
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-4 py-7 sm:px-6 lg:px-10">
        {/* رأس الدورة */}
        <section className="overflow-hidden rounded-3xl border border-[#eadfce] bg-white shadow-sm">
          <div className="grid lg:grid-cols-[1.05fr_1fr]">
            {/* الصورة */}
            <div className="relative min-h-[300px] bg-[#f1ece4] lg:min-h-[520px]">
              {course.image_url ? (
                <img
                  src={
                    course.image_url
                  }
                  alt={
                    course.title
                  }
                  className="h-full min-h-[300px] w-full object-cover lg:min-h-[520px]"
                />
              ) : (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center lg:min-h-[520px]">
                  <ImageIcon
                    size={64}
                    className="text-[#c6a56f]"
                  />

                  <p className="mt-4 font-bold text-[#728196]">
                    صورة الدورة
                  </p>
                </div>
              )}
            </div>

            {/* البيانات */}
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <div className="flex flex-wrap gap-2">
                {course.category && (
                  <span className="rounded-full bg-[#f7eddf] px-3 py-1.5 text-xs font-bold text-[#a8752e]">
                    {course.category}
                  </span>
                )}

                <span className="rounded-full bg-[#edf4fa] px-3 py-1.5 text-xs font-bold text-[#315f82]">
                  {getTrainingTypeLabel(
                    course.training_type
                  )}
                </span>

                {course.certificate_enabled && (
                  <span className="rounded-full bg-[#eaf6ef] px-3 py-1.5 text-xs font-bold text-[#34825d]">
                    شهادة
                  </span>
                )}
              </div>

              <h1 className="mt-5 text-3xl font-bold leading-[1.5] sm:text-4xl">
                {course.title}
              </h1>

              {course.short_description && (
                <p className="mt-4 text-base leading-8 text-[#657487] sm:text-lg">
                  {
                    course.short_description
                  }
                </p>
              )}

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <QuickInfo
                  icon={
                    <TrainingIcon
                      size={19}
                    />
                  }
                  label="نوع التدريب"
                  value={getTrainingTypeLabel(
                    course.training_type
                  )}
                />

                <QuickInfo
                  icon={
                    <Clock3
                      size={19}
                    />
                  }
                  label="الساعات التدريبية"
                  value={
                    course.training_hours
                      ? `${course.training_hours} ساعة`
                      : "غير محددة"
                  }
                />

                <QuickInfo
                  icon={
                    <CalendarDays
                      size={19}
                    />
                  }
                  label="عدد الأيام"
                  value={
                    course.training_days
                      ? `${course.training_days} يوم`
                      : "غير محدد"
                  }
                />

                <QuickInfo
                  icon={
                    <Users
                      size={19}
                    />
                  }
                  label="المقاعد"
                  value={
                    course.seats
                      ? `${course.seats} مقعد`
                      : "غير محدودة"
                  }
                />
              </div>

              <div className="mt-7 flex flex-col gap-3 rounded-2xl bg-[#faf7f1] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-[#758397]">
                    رسوم الدورة
                  </p>

                  <p className="mt-1 text-2xl font-bold text-[#a8752e]">
                    {formatPrice(
                      course.price
                    )}
                  </p>
                </div>

                {course.registration_open ? (
                  <Link
                    href={`/courses/${courseId}/register`}
                    className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#102f4c] px-7 py-3 font-bold text-white transition hover:bg-[#173e61]"
                  >
                    التسجيل في الدورة
                  </Link>
                ) : (
                  <span className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#e7e3dc] px-7 py-3 font-bold text-[#6d7782]">
                    التسجيل مغلق
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* الموعد */}
        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <DateCard
            title="بداية الدورة"
            date={formatDate(
              course.start_at
            )}
            time={formatTime(
              course.start_at
            )}
          />

          <DateCard
            title="نهاية الدورة"
            date={formatDate(
              course.end_at
            )}
            time={formatTime(
              course.end_at
            )}
          />
        </section>

        {/* الوصف */}
        {course.description && (
          <ContentSection
            icon={
              <FileText
                size={22}
              />
            }
            title="عن الدورة"
          >
            <p className="whitespace-pre-line text-sm leading-8 text-[#5f7083] sm:text-base">
              {
                course.description
              }
            </p>
          </ContentSection>
        )}

        {/* الأهداف */}
        {objectives.length >
          0 && (
          <ContentSection
            icon={
              <CheckCircle2
                size={22}
              />
            }
            title="أهداف الدورة"
          >
            <div className="grid gap-3 md:grid-cols-2">
              {objectives.map(
                (
                  item,
                  index
                ) => (
                  <InfoItem
                    key={
                      `${item}-${index}`
                    }
                    text={
                      item
                    }
                  />
                )
              )}
            </div>
          </ContentSection>
        )}

        {/* المحاور */}
        {topics.length > 0 && (
          <ContentSection
            icon={
              <BookOpen
                size={22}
              />
            }
            title="محاور الدورة"
          >
            <div className="grid gap-3 md:grid-cols-2">
              {topics.map(
                (
                  item,
                  index
                ) => (
                  <InfoItem
                    key={
                      `${item}-${index}`
                    }
                    text={
                      item
                    }
                  />
                )
              )}
            </div>
          </ContentSection>
        )}

        {/* الفئة المستهدفة */}
        {audience.length >
          0 && (
          <ContentSection
            icon={
              <Users
                size={22}
              />
            }
            title="الفئة المستهدفة"
          >
            <div className="flex flex-wrap gap-3">
              {audience.map(
                (
                  item,
                  index
                ) => (
                  <span
                    key={`${item}-${index}`}
                    className="rounded-xl bg-[#faf7f1] px-4 py-3 text-sm font-bold text-[#53677b]"
                  >
                    {item}
                  </span>
                )
              )}
            </div>
          </ContentSection>
        )}

        {/* الجهة والشهادة */}
        {(course.provider_name ||
          course
            .accreditation_number ||
          course
            .certificate_enabled) && (
          <ContentSection
            icon={
              <GraduationCap
                size={22}
              />
            }
            title="الجهة والشهادة"
          >
            <div className="grid gap-4 md:grid-cols-2">
              {course.provider_name && (
                <DetailBox
                  title="الجهة المقدمة"
                  value={
                    course.provider_name
                  }
                />
              )}

              {course
                .accreditation_number && (
                <DetailBox
                  title="رقم الاعتماد"
                  value={
                    course
                      .accreditation_number
                  }
                />
              )}

              {course
                .certificate_enabled && (
                <DetailBox
                  title="الشهادة"
                  value={
                    course.certificate_issuer
                      ? `شهادة من ${course.certificate_issuer}`
                      : "تشمل شهادة"
                  }
                />
              )}

              {course
                .certificate_notes && (
                <DetailBox
                  title="ملاحظات الشهادة"
                  value={
                    course
                      .certificate_notes
                  }
                />
              )}
            </div>
          </ContentSection>
        )}

        {/* المزايا */}
        {(course.allow_materials ||
          course.allow_recordings) && (
          <ContentSection
            icon={
              <GraduationCap
                size={22}
              />
            }
            title="ماذا تشمل الدورة؟"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {course.allow_materials && (
                <FeatureCard
                  title="مواد تدريبية"
                  description="محتوى وملفات تدريبية مرتبطة بالدورة."
                  icon={
                    <FileText
                      size={24}
                    />
                  }
                />
              )}

              {course.allow_recordings && (
                <FeatureCard
                  title="تسجيلات"
                  description="إمكانية إتاحة تسجيلات اللقاءات بحسب إعدادات الدورة."
                  icon={
                    <Video
                      size={24}
                    />
                  }
                />
              )}
            </div>
          </ContentSection>
        )}

        {/* البروشور */}
        {course.brochure_url && (
          <ContentSection
            icon={
              <ImageIcon
                size={22}
              />
            }
            title="بروشور الدورة"
          >
            {course.brochure_type ===
            "image" ? (
              <div className="overflow-hidden rounded-2xl border border-[#eee3d3] bg-[#faf8f4]">
                <img
                  src={
                    course.brochure_url
                  }
                  alt={`بروشور ${course.title}`}
                  className="mx-auto max-h-[850px] w-auto max-w-full object-contain"
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-[#eee3d3] bg-[#faf8f4] p-6 text-center">
                <FileText
                  size={46}
                  className="mx-auto text-[#b88739]"
                />

                <h3 className="mt-3 font-bold">
                  بروشور الدورة PDF
                </h3>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href={`/courses/${courseId}/brochure`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 text-sm font-bold text-white"
              >
                <ExternalLink
                  size={17}
                />

                عرض البروشور
              </Link>

              {course
                .brochure_download_allowed && (
                <a
                  href={
                    course.brochure_url
                  }
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="inline-flex items-center gap-2 rounded-xl border border-[#b88739] px-5 py-3 text-sm font-bold text-[#a8752e]"
                >
                  <Download
                    size={17}
                  />

                  تحميل البروشور
                </a>
              )}
            </div>
          </ContentSection>
        )}

        {/* التواصل */}
        {(course.contact_whatsapp ||
          course.contact_email) && (
          <ContentSection
            icon={
              <MessageCircle
                size={22}
              />
            }
            title="التواصل والاستفسارات"
          >
            <div className="flex flex-wrap gap-3">
              {course.contact_whatsapp && (
                <a
                  href={`https://wa.me/${course.contact_whatsapp.replace(
                    /\D/g,
                    ""
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#102f4c] px-5 py-3 text-sm font-bold text-white"
                >
                  <MessageCircle
                    size={18}
                  />

                  واتساب
                </a>
              )}

              {course.contact_email && (
                <a
                  href={`mailto:${course.contact_email}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#b88739] px-5 py-3 text-sm font-bold text-[#a8752e]"
                >
                  <Mail
                    size={18}
                  />

                  البريد الإلكتروني
                </a>
              )}
            </div>
          </ContentSection>
        )}

        {/* التسجيل الأخير */}
        <section className="mt-8 rounded-3xl bg-[#123552] p-6 text-white sm:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-bold text-[#e6c791]">
                أكاديمية المنال
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                {course.registration_open
                  ? "هل ترغبين في الالتحاق بالدورة؟"
                  : "التسجيل مغلق حاليًا"}
              </h2>

              <p className="mt-2 text-sm leading-7 text-white/70">
                {course.registration_open
                  ? "أكملي التسجيل واختاري الباقة المناسبة ثم تابعي إجراءات السداد."
                  : "يمكنك متابعة المنصة لمعرفة مواعيد فتح التسجيل القادمة."}
              </p>
            </div>

            {course.registration_open && (
              <Link
                href={`/courses/${courseId}/register`}
                className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-[#b88739] px-7 py-3 font-bold text-white"
              >
                التسجيل الآن
              </Link>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function QuickInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#eee3d3] p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </span>

      <div>
        <p className="text-xs text-[#7c8898]">
          {label}
        </p>

        <p className="mt-1 text-sm font-bold">
          {value}
        </p>
      </div>
    </div>
  );
}

function DateCard({
  title,
  date,
  time,
}: {
  title: string;
  date: string;
  time: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          <CalendarDays
            size={21}
          />
        </span>

        <div>
          <p className="text-sm text-[#758397]">
            {title}
          </p>

          <p className="mt-1 font-bold">
            {date}
          </p>

          {time && (
            <p className="mt-1 text-sm text-[#a8752e]">
              {time}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ContentSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
          {icon}
        </span>

        <h2 className="text-xl font-bold">
          {title}
        </h2>
      </div>

      {children}
    </section>
  );
}

function InfoItem({
  text,
}: {
  text: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-[#faf8f4] p-4">
      <CheckCircle2
        size={18}
        className="mt-1 shrink-0 text-[#b88739]"
      />

      <p className="text-sm leading-7 text-[#53677b]">
        {text}
      </p>
    </div>
  );
}

function DetailBox({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-4">
      <p className="text-xs text-[#7c8898]">
        {title}
      </p>

      <p className="mt-2 font-bold leading-7">
        {value}
      </p>
    </div>
  );
}

function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 rounded-2xl border border-[#eee3d3] p-5">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </span>

      <div>
        <h3 className="font-bold">
          {title}
        </h3>

        <p className="mt-2 text-sm leading-7 text-[#758397]">
          {description}
        </p>
      </div>
    </div>
  );
}
