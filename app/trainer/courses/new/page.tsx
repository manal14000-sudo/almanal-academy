"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  FileText,
  GraduationCap,
  ImageIcon,
  Link2,
  Loader2,
  Mail,
  MessageCircle,
  Save,
  Upload,
  Users,
  Video,
} from "lucide-react";

type SaveStatus = "draft" | "published";

type TrainingType =
  | "live_remote"
  | "in_person"
  | "asynchronous";

type ProposedProgram = {
  id: string;
  program_code: string | null;
  title: string;
  description: string | null;
  category: string | null;
  proposed_training_type: TrainingType | null;
  proposed_duration_hours: number | null;
  proposed_price: number | null;
  voting_status: string;
  converted_course_id: string | null;
};

const MAX_IMAGE_SIZE =
  10 * 1024 * 1024;

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function getAccessToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    localStorage.getItem(
      "academy_access_token"
    ) ||
    sessionStorage.getItem(
      "academy_access_token"
    )
  );
}

function encodeStoragePath(path: string) {
  return path
    .split("/")
    .map((part) =>
      encodeURIComponent(part)
    )
    .join("/");
}

function safeImageName(
  originalName: string
) {
  const extension =
    originalName
      .split(".")
      .pop()
      ?.toLowerCase() || "jpg";

  const unique =
    typeof crypto !== "undefined" &&
    crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`;
