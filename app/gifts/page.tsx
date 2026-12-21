import type { Metadata } from "next";
import "../school.css";
import GiftsView from "@/components/school-calendar/GiftsView";

export const metadata: Metadata = {
  title: "هديتي | أعماق للتدريب والتطوير",
  description: "مفكرات وتقاويم عليها اسمك وشعار أعماق، جاهزة للطباعة على ورق A4.",
};

export default function GiftsPage() {
  return <GiftsView />;
}
