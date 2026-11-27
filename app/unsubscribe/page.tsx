"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function Inner() {
  const token = useSearchParams().get("t") || "";
  const [state, setState] = useState<"loading" | "done" | "error">("loading");

  useEffect(() => {
    (async () => {
      const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!base || !key || !/^[0-9a-f-]{36}$/i.test(token)) {
        setState("error");
        return;
      }
      try {
        const res = await fetch(`${base}/rest/v1/rpc/unsubscribe_marketing`, {
          method: "POST",
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({ p_token: token }),
        });
        const ok = res.ok ? await res.json() : false;
        setState(ok ? "done" : "error");
      } catch {
        setState("error");
      }
    })();
  }, [token]);

  return (
    <main dir="rtl" className="flex min-h-screen items-center justify-center bg-[#f8f5ef] p-6 text-[#102f4c]">
      <div className="max-w-md rounded-3xl border border-[#eadfce] bg-white p-8 text-center shadow-sm">
        <h1 className="mb-3 text-xl font-extrabold">أكاديمية أعماق</h1>
        {state === "loading" && <p>جاري المعالجة...</p>}
        {state === "done" && (
          <p className="leading-8">
            تم إيقاف استقبال العروض والبرامج. يمكنك إعادة تفعيلها في أي وقت من حسابك.
          </p>
        )}
        {state === "error" && (
          <p className="leading-8">
            الرابط غير صالح. يمكنك إيقاف الاستقبال من حسابك في الموقع.
          </p>
        )}
      </div>
    </main>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
