import Link from "next/link";

export default function AttendancePage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f5ef] p-8 text-[#102f4c]">
      <div className="mx-auto max-w-xl rounded-3xl border border-[#eee3d3] bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-extrabold">الحضور</h1>
        <p className="mt-3 leading-8 text-[#657487]">
          تسجيل الحضور لم يُفعّل بعد في المنصة. سيُضاف لاحقًا عند الحاجة.
        </p>
        <Link href="/trainer" className="mt-5 inline-block font-bold text-[#9d6d2a]">
          العودة إلى لوحة المدربة
        </Link>
      </div>
    </main>
  );
}
