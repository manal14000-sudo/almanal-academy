import Link from "next/link";

export default function AttendancePage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#f2f7f6] p-8 text-[#1d3540]">
      <div className="mx-auto max-w-xl rounded-3xl border border-[#cfe0dc] bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-extrabold">الحضور</h1>
        <p className="mt-3 leading-8 text-[#4a6470]">
          تسجيل الحضور لم يُفعّل بعد في المنصة. سيُضاف لاحقًا عند الحاجة.
        </p>
        <Link href="/trainer" className="mt-5 inline-block font-bold text-[#2a6670]">
          العودة إلى لوحة المدربة
        </Link>
      </div>
    </main>
  );
}
