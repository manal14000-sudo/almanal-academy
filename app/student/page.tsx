"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  LogOut,
  Medal,
  PlayCircle,
  Star,
  UserRound,
  Video,
} from "lucide-react";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
  membership_status: string | null;
  profile_completed: boolean | null;

  /*
    سنضيف لاحقًا:
    training_record_number
    loyalty_points
    loyalty_stars
  */
};

type Registration = {
  id: string;
  course_id: string;
  trainee_id: string;
  package_id: string | null;

  registration_status:
    | "pending_payment"
    | "payment_uploaded"
    | "under_review"
    | "approved"
    | "rejected"
    | "cancelled";

  payment_status:
    | "unpaid"
    | "receipt_uploaded"
    | "paid"
    | "rejected"
    | "refunded";

  amount_due: number | string | null;

  created_at: string;
};

type Course = {
  id: string;
  title: string;

  short_description: string | null;

  training_type:
    | "live_remote"
    | "in_person"
    | "asynchronous";

  image_url: string | null;

  start_at: string | null;
  end_at: string | null;

  training_hours: number | string | null;

  certificate_enabled: boolean;

  status:
    | "draft"
    | "published"
    | "archived";
