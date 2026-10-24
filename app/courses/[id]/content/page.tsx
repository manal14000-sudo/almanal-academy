"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CirclePlus,
  Download,
  ExternalLink,
  FileArchive,
  FileImage,
  FileText,
  Link2,
  Loader2,
  Pencil,
  Presentation,
  Save,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";

type Course = {
  id: string;
  title: string;
};

type Session = {
  id: string;
  title: string;
  session_number: number | null;
};

type ContentType =
  | "video"
  | "pdf"
  | "word"
  | "powerpoint"
  | "image"
  | "zip"
  | "external_link";

type VisibilityRule =
  | "manual"
  | "immediate"
  | "after_session"
  | "after_course";

type ContentItem = {
  id: string;
  course_id: string;
  session_id: string | null;
  title: string;
  description: string | null;
  content_type: ContentType;
  storage_path: string | null;
  external_url: string | null;
  file_name: string | null;
  mime_type: string | null;
  file_size: number | null;
  video_duration_seconds: number | null;
  downloadable: boolean;
  visibility_rule: VisibilityRule;
  is_visible: boolean;
  sort_order: number;
};

const MAX_FILE_SIZE = 50 * 1024 * 1024;

const allowedMimeTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/zip",
];

function getAccessToken() {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("academy_access_token") ||
    sessionStorage.getItem("academy_access_token")
  );
}

function getContentIcon(type: ContentType) {
  switch (type) {
