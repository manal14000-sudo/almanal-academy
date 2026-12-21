import type { Metadata } from "next";
import "../school.css";
import CalendarView from "@/components/school-calendar/CalendarView";

export const metadata: Metadata = {
  title: "التقويم الدراسي 1448 | أعماق للتدريب والتطوير",
  description: "الأيام الدراسية والإجازات والاختبارات بالتاريخين الهجري والميلادي للعام الدراسي 1448 هـ.",
};

export default function CalendarPage() {
  return <CalendarView />;
}
