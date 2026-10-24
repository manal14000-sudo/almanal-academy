"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  Filter,
  GraduationCap,
  Laptop2,
  Loader2,
  Mail,
  Phone,
  Search,
  UserRound,
  Users,
  Video,
  WalletCards,
  XCircle,
} from "lucide-react";

type TrainingType =
  | "حضوري مباشر"
  | "عن بُعد مباشر"
  | "غير متزامن";

type RegistrationStatus =
  | "مؤكد"
  | "بانتظار التأكيد"
  | "ملغي";

type PaymentStatus =
  | "مسدد"
  | "غير مسدد"
  | "مجاني"
  | "الإيصال مرفوع"
  | "قيد المراجعة"
  | "مرفوض";

type Registration = {
  id: string;
  traineeName: string;
  email: string;
  phone: string;
  courseName: string;
  trainingType: TrainingType;
  registrationDate: string;
  courseStartDate: string;
  paymentStatus: PaymentStatus;
  amount: number;
  status: RegistrationStatus;
};

type RegistrationRow = {
  id: string;
  course_id: string;
  trainee_id: string;
  registration_status: string;
  payment_status: string;
  amount_due: number | string | null;
  created_at: string;
};

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
};

type CourseRow = {
  id: string;
  title: string;
  training_type:
    | "live_remote"
    | "in_person"
    | "asynchronous";
  start_at: string | null;
};

function getAccessToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function formatDate(value: string | null) {
