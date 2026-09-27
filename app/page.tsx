import Link from "next/link";
import {
  ArrowLeft,
  BookOpenCheck,
  GraduationCap,
  LogIn,
  Sparkles,
  UserPlus,
} from "lucide-react";

export default function HomePage() {
  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f8f5ef] text-[#102f4c]"
    >
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* الجانب التعريفي */}
        <section className="relative flex min-h-[430px] overflow-hidden bg-[#123552] px-5 py-10 text-white sm:px-8 md:px-10 lg:min-h-screen lg:p-12">
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full border-[40px] border-white/5 sm:h-72 sm:w-72 lg:h-80 lg:w-80 lg:border-[50px]" />

          <div className="absolute -bottom-20 right-10 h-56 w-56 rounded-full bg-[#b88739]/10 blur-2xl sm:h-64 sm:w-64 lg:right-20 lg:h-72 lg:w-72" />

          <div className="relative z-10 flex w-full flex-col justify-between">
            <div>
              <div className="mb-10 sm:mb-12">
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#b88739] text-2xl font-bold">
                  م
                </div>

                <h1 className="text-3xl font-bold sm:text-4xl">
                  أكاديمية المنال
                </h1>

                <p className="mt-2 text-[#e6c791]">
                  للتدريب والتطوير
                </p>
              </div>

              <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-[#f0d6a5]">
                <Sparkles size={16} />
                تعلم وتطوير مستمر
              </p>

              <h2 className="max-w-2xl text-3xl font-bold leading-[1.5] sm:text-4xl lg:text-5xl">
                رحلة تدريبية احترافية
                <br />
                تبدأ من هنا
              </h2>

              <p className="mt-5 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
                دورات تدريبية مباشرة وغير متزامنة،
                محتوى تدريبي منظم، وملفات وحقائب
                تساعدك على تطوير مهاراتك.
              </p>
            </div>

            <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-5 sm:mt-12">
              <div className="flex items-start gap-3">
                <GraduationCap
                  size={24}
                  className="mt-1 shrink-0 text-[#e6c791]"
                />

                <p className="text-sm leading-7 text-white/80 sm:text-base">
                  يمكنك طلب العضوية أولًا، وبعد اعتمادها
                  تستكمل بياناتك وتدخل إلى الدورات والمحتوى
                  المتاح في حسابك.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* الجانب الرئيسي */}
        <section className="flex items-center justify-center px-4 py-8 sm:px-6 md:px-10 lg:px-12">
          <div className="w-full max-w-2xl">
            <div className="mb-8">
              <p className="mb-3 text-sm font-bold text-[#a8752e]">
                أهلاً بك
              </p>

              <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
                ابدأ من المكان المناسب لك
              </h2>

              <p className="mt-3 max-w-xl leading-7 text-[#758397]">
                إذا لم يكن لديك حساب، ابدأ بطلب
                عضوية. وإذا كانت عضويتك معتمدة،
                يمكنك تسجيل الدخول مباشرة.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* طلب عضوية */}
              <Link
                href="/register"
                className="group rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f4eadb] text-[#b88739]">
                  <UserPlus size={23} />
                </div>

                <h3 className="text-xl font-bold">
                  طلب عضوية جديدة
                </h3>

                <p className="mt-2 text-sm leading-7 text-[#758397]">
                  أرسل بياناتك الأساسية وسيتم
                  مراجعة الطلب من الإدارة.
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-bold text-[#a8752e]">
                  بدء التسجيل
                  <ArrowLeft
                    size={16}
                    className="transition group-hover:-translate-x-1"
                  />
                </div>
              </Link>

              {/* تسجيل الدخول */}
              <Link
                href="/login"
                className="group rounded-3xl border border-[#eee3d3] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf0f5] text-[#123552]">
                  <LogIn size={23} />
                </div>

                <h3 className="text-xl font-bold">
                  تسجيل الدخول
                </h3>

                <p className="mt-2 text-sm leading-7 text-[#758397]">
                  ادخل إلى حسابك للوصول إلى
                  الدورات والملفات والمحتوى التدريبي.
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-bold text-[#123552]">
                  الدخول إلى الحساب
                  <ArrowLeft
                    size={16}
                    className="transition group-hover:-translate-x-1"
                  />
                </div>
              </Link>
            </div>

            <div className="mt-6 rounded-3xl border border-[#eee3d3] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
                  <BookOpenCheck size={21} />
                </div>

                <div>
                  <h3 className="font-bold">
                    محتوى تدريبي منظم
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-[#758397]">
                    تشمل الأكاديمية دورات مباشرة،
                    تسجيلات، ملفات PDF، أنشطة،
                    وحقائب تدريبية بحسب كل برنامج.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-6 text-center text-xs leading-6 text-[#8b96a3]">
              أكاديمية المنال للتدريب والتطوير
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
