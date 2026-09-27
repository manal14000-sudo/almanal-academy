"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  FileText,
  ImageIcon,
  Link2,
  Save,
  Target,
  Users,
  Video,
  Award,
  Building2,
  BadgeCheck,
  CircleDollarSign,
} from "lucide-react";

export default function NewCoursePage() {
  const [trainingType, setTrainingType] = useState<"synchronous" | "asynchronous">(
    "synchronous"
  );

  const [isFree, setIsFree] = useState(false);
  const [limitedSeats, setLimitedSeats] = useState(true);
  const [hasCertificate, setHasCertificate] = useState(true);

  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] text-[#102f4c]">
      <div className="mx-auto max-w-[1450px] px-5 py-8 lg:px-10">

        {/* رأس الصفحة */}
        <div className="mb-8">
          <Link
            href="/trainer/courses"
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[#a8752e]"
          >
            <ArrowRight size={16} />
            العودة إلى الدورات
          </Link>

          <h1 className="text-3xl font-bold lg:text-4xl">
            إنشاء دورة تدريبية جديدة
          </h1>

          <p className="mt-2 text-base text-[#758397]">
            أدخلي بيانات الدورة التدريبية، ويمكنك حفظها كمسودة قبل نشرها.
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_330px]">

          {/* النموذج الرئيسي */}
          <section className="space-y-6">

            {/* البيانات الأساسية */}
            <Card>
              <SectionTitle
                icon={<BookOpen size={21} />}
                title="البيانات الأساسية"
                subtitle="المعلومات الرئيسية التي ستظهر للمتدربين"
              />

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <Field label="اسم الدورة" required>
                  <input
                    type="text"
                    placeholder="مثال: تطبيقات الذكاء الاصطناعي في التعليم"
                    className="input-style"
                  />
                </Field>

                <Field label="التصنيف">
                  <select className="input-style">
                    <option>اختاري التصنيف</option>
                    <option>الذكاء الاصطناعي</option>
                    <option>التقنيات التعليمية</option>
                    <option>استراتيجيات التدريب</option>
                    <option>التطوير المهني</option>
                    <option>القيادة</option>
                    <option>التقويم</option>
                    <option>تصميم الحقائب التدريبية</option>
                    <option>أخرى</option>
                  </select>
                </Field>

                <div className="md:col-span-2">
                  <Field label="وصف مختصر للدورة" required>
                    <textarea
                      rows={4}
                      placeholder="اكتبي وصفًا مختصرًا وواضحًا عن الدورة..."
                      className="input-style resize-none"
                    />
                  </Field>
                </div>
              </div>
            </Card>

            {/* الجهة التدريبية */}
            <Card>
              <SectionTitle
                icon={<Building2 size={21} />}
                title="الجهة التدريبية"
                subtitle="بيانات المعهد أو المركز المرتبط بالدورة"
              />

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <Field label="اسم المعهد أو المركز">
                  <input
                    type="text"
                    placeholder="مثال: معهد التدريب..."
                    className="input-style"
                  />
                </Field>

                <Field label="رقم اعتماد الدورة أو البرنامج">
                  <input
                    type="text"
                    placeholder="اختياري"
                    className="input-style"
                  />
                </Field>
              </div>
            </Card>

            {/* نوع التدريب */}
            <Card>
              <SectionTitle
                icon={<Video size={21} />}
                title="نوع التدريب"
                subtitle="حددي طريقة تقديم الدورة"
              />

              <div className="mt-6 grid gap-4 md:grid-cols-2">

                <button
                  type="button"
                  onClick={() => setTrainingType("synchronous")}
                  className={`rounded-2xl border p-5 text-right transition ${
                    trainingType === "synchronous"
                      ? "border-[#b88739] bg-[#fff8ed] shadow-sm"
                      : "border-[#e7ded0] bg-white hover:border-[#b88739]"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`mt-1 h-4 w-4 rounded-full border-4 ${
                        trainingType === "synchronous"
                          ? "border-[#b88739]"
                          : "border-[#c8c0b5]"
                      }`}
                    />

                    <div>
                      <div className="text-base font-bold">
                        تدريب متزامن
                      </div>

                      <p className="mt-1 text-sm leading-6 text-[#758397]">
                        دورة مباشرة في موعد محدد مثل Zoom.
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTrainingType("asynchronous")}
                  className={`rounded-2xl border p-5 text-right transition ${
                    trainingType === "asynchronous"
                      ? "border-[#b88739] bg-[#fff8ed] shadow-sm"
                      : "border-[#e7ded0] bg-white hover:border-[#b88739]"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`mt-1 h-4 w-4 rounded-full border-4 ${
                        trainingType === "asynchronous"
                          ? "border-[#b88739]"
                          : "border-[#c8c0b5]"
                      }`}
                    />

                    <div>
                      <div className="text-base font-bold">
                        تدريب غير متزامن
                      </div>

                      <p className="mt-1 text-sm leading-6 text-[#758397]">
                        فيديوهات وملفات ومحتوى مسجل متاح في أي وقت.
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              {trainingType === "synchronous" && (
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <Field label="رابط Zoom أو رابط البث">
                      <div className="relative">
                        <Link2
                          size={18}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                        />

                        <input
                          type="text"
                          placeholder="https://..."
                          className="input-style pr-12"
                        />
                      </div>
                    </Field>
                  </div>

                  <Field label="وقت بداية التدريب">
                    <input type="time" className="input-style" />
                  </Field>

                  <Field label="وقت نهاية التدريب">
                    <input type="time" className="input-style" />
                  </Field>
                </div>
              )}
            </Card>

            {/* المواعيد */}
            <Card>
              <SectionTitle
                icon={<CalendarDays size={21} />}
                title="المواعيد والساعات"
                subtitle="تنظيم الجدول الزمني للدورة"
              />

              <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                <Field label="تاريخ البداية" required>
                  <input type="date" className="input-style" />
                </Field>

                <Field label="تاريخ النهاية" required>
                  <input type="date" className="input-style" />
                </Field>

                <Field label="عدد الأيام">
                  <input
                    type="number"
                    min="1"
                    placeholder="3"
                    className="input-style"
                  />
                </Field>

                <Field label="عدد الساعات" required>
                  <div className="relative">
                    <Clock3
                      size={18}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8a96a5]"
                    />

                    <input
                      type="number"
                      min="1"
                      placeholder="12"
                      className="input-style pr-12"
                    />
                  </div>
                </Field>
              </div>
            </Card>

            {/* الرسوم */}
            <Card>
              <SectionTitle
                icon={<CircleDollarSign size={21} />}
                title="الرسوم والمقاعد"
                subtitle="حددي رسوم التسجيل والطاقة الاستيعابية"
              />

              <div className="mt-6 space-y-6">
                <ToggleRow
                  title="الدورة مجانية"
                  description="عند تفعيل هذا الخيار لن تظهر رسوم للتسجيل"
                  checked={isFree}
                  onChange={setIsFree}
                />

                {!isFree && (
                  <Field label="رسوم الدورة" required>
                    <div className="relative max-w-md">
                      <input
                        type="number"
                        min="0"
                        placeholder="350"
                        className="input-style pl-16"
                      />

                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#758397]">
                        ريال
                      </span>
                    </div>
                  </Field>
                )}

                <div className="border-t border-[#eee7dc] pt-5">
                  <ToggleRow
                    title="عدد المقاعد محدود"
                    description="فعّلي الخيار إذا كان للدورة عدد محدد من المقاعد"
                    checked={limitedSeats}
                    onChange={setLimitedSeats}
                  />
                </div>

                {limitedSeats && (
                  <Field label="الحد الأقصى للمتدربين">
                    <input
                      type="number"
                      min="1"
                      placeholder="50"
                      className="input-style max-w-md"
                    />
                  </Field>
                )}
              </div>
            </Card>

            {/* الشهادة */}
            <Card>
              <SectionTitle
                icon={<Award size={21} />}
                title="بيانات الشهادة"
                subtitle="إعداد معلومات الشهادة المرتبطة بالدورة"
              />

              <div className="mt-6 space-y-6">
                <ToggleRow
                  title="الدورة مؤهلة للحصول على شهادة"
                  description="يتم إصدار الشهادة من المعهد أو المركز التدريبي"
                  checked={hasCertificate}
                  onChange={setHasCertificate}
                />

                {hasCertificate && (
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label="الجهة المصدرة للشهادة">
                      <input
                        type="text"
                        placeholder="اسم المعهد أو المركز"
                        className="input-style"
                      />
                    </Field>

                    <Field label="عدد الساعات المعتمدة">
                      <input
                        type="number"
                        placeholder="12"
                        className="input-style"
                      />
                    </Field>

                    <div className="md:col-span-2">
                      <Field label="ملاحظات الشهادة">
                        <textarea
                          rows={3}
                          placeholder="مثال: تصدر الشهادة بعد إكمال الحضور..."
                          className="input-style resize-none"
                        />
                      </Field>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* أهداف الدورة */}
            <Card>
              <SectionTitle
                icon={<Target size={21} />}
                title="أهداف الدورة"
                subtitle="ما الذي سيكتسبه المتدرب من الدورة؟"
              />

              <div className="mt-6">
                <textarea
                  rows={6}
                  placeholder={`مثال:
- التعرف على أساسيات الذكاء الاصطناعي
- تطبيق الأدوات في التعليم
- إنتاج محتوى تعليمي رقمي`}
                  className="input-style resize-none"
                />
              </div>
            </Card>

            {/* تفاصيل البرنامج */}
            <Card>
              <SectionTitle
                icon={<FileText size={21} />}
                title="تفاصيل البرنامج"
                subtitle="الفئة المستهدفة والمحاور الرئيسية"
              />

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <Field label="الفئة المستهدفة">
                  <textarea
                    rows={5}
                    placeholder="مثال: المعلمون، المدربون، المشرفون..."
                    className="input-style resize-none"
                  />
                </Field>

                <Field label="محاور الدورة">
                  <textarea
                    rows={5}
                    placeholder="اكتبي المحاور الرئيسية للدورة..."
                    className="input-style resize-none"
                  />
                </Field>
              </div>
            </Card>
          </section>

          {/* العمود الجانبي */}
          <aside className="space-y-6">
            <Card>
              <div className="mb-4 flex items-center gap-2 text-lg font-bold">
                <ImageIcon size={19} className="text-[#b88739]" />
                صورة الدورة
              </div>

              <div className="flex min-h-48 items-center justify-center rounded-2xl border-2 border-dashed border-[#ddd2c2] bg-[#faf8f4]">
                <div className="text-center">
                  <ImageIcon
                    size={38}
                    className="mx-auto mb-3 text-[#b88739]"
                  />

                  <p className="font-bold">رفع صورة الدورة</p>

                  <p className="mt-1 text-xs text-[#8491a0]">
                    PNG أو JPG
                  </p>
                </div>
              </div>

              <button className="mt-4 w-full rounded-xl border border-[#b88739] px-4 py-3 text-sm font-bold text-[#9d6d2a] transition hover:bg-[#fff8ed]">
                اختيار صورة
              </button>
            </Card>

            <Card>
              <h3 className="mb-5 text-lg font-bold">
                حالة الدورة
              </h3>

              <label className="mb-4 flex items-center justify-between gap-4">
                <span>
                  <span className="block text-sm font-bold">
                    متاحة للتسجيل
                  </span>

                  <span className="text-xs text-[#8491a0]">
                    يسمح للمتدربين بالتسجيل
                  </span>
                </span>

                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4"
                />
              </label>

              <label className="flex items-center justify-between gap-4">
                <span>
                  <span className="block text-sm font-bold">
                    إظهار في الموقع
                  </span>

                  <span className="text-xs text-[#8491a0]">
                    تظهر ضمن الدورات المتاحة
                  </span>
                </span>

                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4"
                />
              </label>
            </Card>

            <div className="sticky top-6 rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <BadgeCheck size={20} className="text-[#b88739]" />

                <h3 className="text-lg font-bold">
                  حفظ الدورة
                </h3>
              </div>

              <button className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#b88739] px-4 py-3 font-bold text-[#9d6d2a] transition hover:bg-[#fff8ed]">
                <Save size={18} />
                حفظ كمسودة
              </button>

              <button className="w-full rounded-xl bg-[#102f4c] px-4 py-3 font-bold text-white transition hover:bg-[#173e61]">
                إنشاء ونشر الدورة
              </button>

              <p className="mt-4 text-center text-xs leading-5 text-[#8a96a5]">
                في المرحلة القادمة سيتم ربط عملية الحفظ بقاعدة بيانات Supabase.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Card({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white p-6 shadow-sm">
      {children}
    </div>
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

function SectionTitle({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </span>

      <div>
        <h2 className="text-xl font-bold">
          {title}
        </h2>

        <p className="mt-1 text-sm text-[#7c8898]">
          {subtitle}
        </p>
      </div>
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
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-5">
      <div>
        <div className="font-bold">
          {title}
        </div>

        <p className="mt-1 text-sm text-[#7c8898]">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          checked ? "bg-[#b88739]" : "bg-[#d8d4ce]"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "right-6" : "right-1"
          }`}
        />
      </button>
    </label>
  );
}