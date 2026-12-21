"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

type Profile = {
  id: string;
  role: string | null;
  membership_status: string | null;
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

function clearSession() {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem("academy_access_token");
  localStorage.removeItem("academy_refresh_token");

  sessionStorage.removeItem("academy_access_token");
  sessionStorage.removeItem("academy_refresh_token");
}

export default function TrainerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const [checkingAccess, setCheckingAccess] =
    useState(true);

  const [accessAllowed, setAccessAllowed] =
    useState(false);

  useEffect(() => {
    checkTrainerAccess();
  }, []);

  async function checkTrainerAccess() {
    setCheckingAccess(true);
    setAccessAllowed(false);

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const accessToken =
      getAccessToken();

    if (
      !supabaseUrl ||
      !supabaseKey
    ) {
      router.replace("/login");
      return;
    }

    if (!accessToken) {
      router.replace("/login");
      return;
    }

    const headers = {
      apikey: supabaseKey,
      Authorization: `Bearer ${accessToken}`,
    };

    try {
      /*
        أولًا:
        نتأكد أن جلسة المستخدم ما زالت صالحة.
      */
      const userResponse =
        await fetch(
          `${supabaseUrl}/auth/v1/user`,
          {
            headers,
            cache: "no-store",
          }
        );

      if (!userResponse.ok) {
        clearSession();

        router.replace("/login");
        return;
      }

      const user =
        await userResponse.json();

      const userId =
        user.id as string;

      if (!userId) {
        clearSession();

        router.replace("/login");
        return;
      }

      /*
        ثانيًا:
        نقرأ دور المستخدم من profiles.
      */
      const profileResponse =
        await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(
            userId
          )}&select=id,role,membership_status&limit=1`,
          {
            headers,
            cache: "no-store",
          }
        );

      if (!profileResponse.ok) {
        router.replace("/student");
        return;
      }

      const profileData: Profile[] =
        await profileResponse.json();

      if (!profileData.length) {
        router.replace("/student");
        return;
      }

      const profile =
        profileData[0];

      /*
        المدرب / الإدارة فقط يسمح له بدخول /trainer
      */
      if (profile.role !== "admin") {
        router.replace("/student");
        return;
      }

      /*
        إذا وصلنا هنا فالحساب إداري.
      */
      setAccessAllowed(true);
    } catch {
      router.replace("/login");
    } finally {
      setCheckingAccess(false);
    }
  }

  /*
    لا نظهر أي صفحة من صفحات المدرب
    قبل انتهاء التحقق من الصلاحية.
  */
  if (checkingAccess) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f2f7f6]"
      >
        <div className="text-center text-[#1d3540]">
          <Loader2
            size={38}
            className="mx-auto animate-spin text-[#2a6670]"
          />

          <p className="mt-4 font-bold">
            جاري التحقق من صلاحية الدخول...
          </p>
        </div>
      </main>
    );
  }

  /*
    إذا لم يكن Admin لا نعرض أي محتوى
    أثناء تنفيذ التحويل.
  */
  if (!accessAllowed) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f2f7f6]"
      >
        <Loader2
          size={34}
          className="animate-spin text-[#2a6670]"
        />
      </main>
    );
  }

  return <>{children}</>;
}
