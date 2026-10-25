"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Eye,
  EyeOff,
  FilePlus2,
  Loader2,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Target,
  Trash2,
  Users,
  Vote,
  X,
} from "lucide-react";

type TrainingType =
  | "in_person"
  | "live_remote"
  | "asynchronous";

type VotingStatus =
  | "draft"
  | "open"
  | "closed"
  | "approved"
  | "rejected"
  | "converted_to_course";

type SourceType =
  | "manual"
  | "training_need"
  | "trainee_suggestion";

type VoteType =
  | "interested"
  | "very_interested"
  | "not_interested";

type ProposedProgram = {
  id: string;
  program_code: string | null;
  title: string;
  description: string | null;
  category: string | null;
  source_type: SourceType;
  source_training_need_id: string | null;
  source_response_id: string | null;
  proposed_training_type: TrainingType | null;
  proposed_duration_hours: number | null;
  proposed_price: number | null;
  voting_status: VotingStatus;
  voting_starts_at: string | null;
  voting_ends_at: string | null;
  is_visible: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  converted_course_id: string | null;
};

type VoteRow = {
  id: string;
  program_id: string;
  trainee_id: string;
  vote_type: VoteType;
  preferred_training_type: TrainingType | null;
  preferred_time: string | null;
  notes: string | null;
  notify_if_launched: boolean;
  created_at: string;
  updated_at: string;
};

type TrainingNeedCatalogItem = {
  id: string;
  title: string;
  item_type: string;
  category: string | null;
  description: string | null;
};

function getAccessToken() {
  if (typeof window === "undefined") {
    return null;
