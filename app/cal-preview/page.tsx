// صفحة معاينة فقط (لا تُدمج في main): شريط علوي مثل لوحة المدربة ولوحة المتدربة مع أيقونة التقويم
import CalendarPopButton from "@/components/CalendarPopButton";
import { Bell, LogOut } from "lucide-react";

export default function Page() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#f2f7f6] text-[#1d3540]">
      <header className="flex min-h-28 items-center justify-between border-b border-[#cfe0dc] bg-white px-6 py-3 lg:px-10">
        <div>
          <p className="mb-1 text-sm text-[#718096]">لوحة المدرب (معاينة)</p>
          <b>الشريط العلوي للمدربة</b>
        </div>
        <div className="flex items-center gap-3">
          <CalendarPopButton />
          <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#e4dacb] bg-white"><Bell size={19} strokeWidth={1.8} /></span>
          <div className="flex items-center gap-3 rounded-full bg-[#f2f7f6] py-1.5 pl-4 pr-1.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2a6670] font-bold text-white">م</div>
            <div className="hidden sm:block"><div className="text-sm font-bold">أ. منال النمري</div><div className="text-xs text-[#4a6470]">مدربة</div></div>
            <span className="keep-colors flex h-10 w-10 items-center justify-center rounded-full bg-[#e3c27e] text-[#1d3540]"><LogOut size={18} strokeWidth={2} /></span>
          </div>
        </div>
      </header>
      <p className="p-10 text-[#4a6470]">اضغطي أيقونة التقويم في الشريط العلوي.</p>
    </main>
  );
}
