// مواعيد «دوراتي» في التقويم: لقاءات الدورات للمتدربة المسجلة، وكل اللقاءات للمدربة
export type CourseEvent = {
  id: string;
  courseId: string;
  course: string;
  title: string;
  starts: string; // ISO
  ends: string | null;
  url: string | null;
  joinText: string | null;
  status: string | null;
  kind: "session" | "course-start" | "course-end";
};

type CourseRow = { id: string; title: string; start_at: string | null; end_at: string | null; status?: string | null };
type SessionRow = {
  id: string;
  course_id: string;
  title: string;
  starts_at: string | null;
  ends_at: string | null;
  meeting_url: string | null;
  join_button_text: string | null;
  status: string | null;
};
type RegRow = { course_id: string; registration_status: string | null; payment_status: string | null };

export function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem("academy_access_token") || sessionStorage.getItem("academy_access_token");
  } catch {
    return null;
  }
}

const fromSession = (s: SessionRow, course: string): CourseEvent | null =>
  s.starts_at && s.status !== "cancelled"
    ? {
        id: s.id,
        courseId: s.course_id,
        course,
        title: s.title,
        starts: s.starts_at,
        ends: s.ends_at,
        url: s.meeting_url,
        joinText: s.join_button_text,
        status: s.status,
        kind: "session",
      }
    : null;

/** لو ما أُضيفت لقاءات للدورة بعد، نعرض يوم بدايتها ويوم نهايتها */
const courseEdges = (c: CourseRow): CourseEvent[] => {
  const out: CourseEvent[] = [];
  if (c.start_at) out.push({ id: c.id + "-s", courseId: c.id, course: c.title, title: "بداية الدورة", starts: c.start_at, ends: null, url: null, joinText: null, status: null, kind: "course-start" });
  if (c.end_at) out.push({ id: c.id + "-e", courseId: c.id, course: c.title, title: "نهاية الدورة", starts: c.end_at, ends: null, url: null, joinText: null, status: null, kind: "course-end" });
  return out;
};

export async function loadMyCourseEvents(): Promise<{ signedIn: boolean; trainer: boolean; events: CourseEvent[] }> {
  const token = getToken();
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!token || !base || !key) return { signedIn: false, trainer: false, events: [] };
  const headers = { apikey: key, Authorization: `Bearer ${token}` };
  const get = async <T,>(path: string): Promise<T | null> => {
    const r = await fetch(`${base}/rest/v1/${path}`, { headers, cache: "no-store" });
    return r.ok ? ((await r.json()) as T) : null;
  };

  const u = await fetch(`${base}/auth/v1/user`, { headers, cache: "no-store" });
  if (!u.ok) return { signedIn: false, trainer: false, events: [] };
  const user = await u.json();
  const prof = await get<{ role: string | null }[]>(`profiles?id=eq.${encodeURIComponent(user.id)}&select=role&limit=1`);
  const role = prof?.[0]?.role || "";
  const trainer = role === "trainer" || role === "admin";

  if (trainer) {
    const [courses, sessions] = await Promise.all([
      get<CourseRow[]>("courses?select=id,title,start_at,end_at,status&status=eq.published"),
      get<SessionRow[]>("course_sessions?select=id,course_id,title,starts_at,ends_at,meeting_url,join_button_text,status&order=starts_at.asc"),
    ]);
    const cs = courses || [];
    const name = (id: string) => cs.find((c) => c.id === id)?.title || "";
    const ev = (sessions || []).map((s) => fromSession(s, name(s.course_id))).filter((x): x is CourseEvent => !!x);
    const withSessions = new Set(ev.map((e) => e.courseId));
    return { signedIn: true, trainer, events: [...ev, ...cs.filter((c) => !withSessions.has(c.id)).flatMap(courseEdges)] };
  }

  const regs = (await get<RegRow[]>(`course_registrations?trainee_id=eq.${encodeURIComponent(user.id)}&select=course_id,registration_status,payment_status`)) || [];
  const active = regs.filter((r) => !["cancelled", "rejected"].includes(r.registration_status || ""));
  if (!active.length) return { signedIn: true, trainer, events: [] };
  const ids = Array.from(new Set(active.map((r) => r.course_id)));
  const courses = (await get<CourseRow[]>(`courses?select=id,title,start_at,end_at&id=in.(${ids.map((i) => `"${i}"`).join(",")})`)) || [];
  const events: CourseEvent[] = [];
  for (const c of courses) {
    const reg = active.find((r) => r.course_id === c.id);
    let sessions: SessionRow[] = [];
    if (reg?.registration_status === "approved" && reg.payment_status === "paid") {
      const r = await fetch(`${base}/rest/v1/rpc/get_trainee_sessions`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ p_course_id: c.id }),
        cache: "no-store",
      });
      if (r.ok) sessions = await r.json();
    }
    const ev = sessions.map((s) => fromSession(s, c.title)).filter((x): x is CourseEvent => !!x);
    events.push(...(ev.length ? ev : courseEdges(c)));
  }
  return { signedIn: true, trainer, events };
}

const TIME = new Intl.DateTimeFormat("ar-SA-u-nu-latn", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Riyadh" });
export const timeLabel = (iso: string) => TIME.format(new Date(iso));
const DAY_KEY = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" });
/** اليوم بتوقيت الرياض بصيغة YYYY-MM-DD */
export const riyadhDay = (iso: string | Date) => DAY_KEY.format(typeof iso === "string" ? new Date(iso) : iso);

/** نص التذكير حسب المتبقي: قبل 3 أيام، يوم، يوم اللقاء، ساعة، 5 دقائق، دقيقة (مثل سَنَد) */
export function reminderText(e: CourseEvent, now: number): { text: string; urgent: boolean; live: boolean } | null {
  const start = new Date(e.starts).getTime();
  const end = e.ends ? new Date(e.ends).getTime() : start + 2 * 3600e3;
  const ms = start - now;
  if (now >= start && now <= end) return { text: `${e.title} بدأ الآن`, urgent: true, live: true };
  if (ms < 0 || ms > 3 * 864e5) return null;
  const mins = Math.ceil(ms / 60e3);
  const today = riyadhDay(new Date(now)) === riyadhDay(e.starts);
  if (mins <= 1) return { text: `${e.title} يبدأ خلال دقيقة`, urgent: true, live: false };
  if (mins <= 5) return { text: `${e.title} يبدأ بعد ${mins} دقائق`, urgent: true, live: false };
  if (mins <= 60) return { text: `${e.title} يبدأ بعد ${mins} دقيقة`, urgent: true, live: false };
  if (today) return { text: `${e.title} اليوم الساعة ${timeLabel(e.starts)}`, urgent: false, live: false };
  const days = Math.round((new Date(riyadhDay(e.starts)).getTime() - new Date(riyadhDay(new Date(now))).getTime()) / 864e5);
  const when = days === 1 ? "غدًا" : days === 2 ? "بعد يومين" : "بعد 3 أيام";
  return { text: `${e.title} ${when} الساعة ${timeLabel(e.starts)}`, urgent: false, live: false };
}
