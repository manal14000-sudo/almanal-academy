"use client";

import { useEffect, useState } from "react";

export type GiftsAccess = { admin: boolean; visible: boolean; ready: boolean };

/** هل تظهر "هديتي" لهذا المستخدم؟ تظهر للمدربة دائمًا، وللمتدربات عند تفعيلها من المدربة. */
export function useGiftsAccess(): GiftsAccess {
  const [state, setState] = useState<GiftsAccess>({ admin: false, visible: false, ready: false });

  useEffect(() => {
    let off = false;
    (async () => {
      let next: GiftsAccess = { admin: false, visible: false, ready: true };
      try {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        const token =
          localStorage.getItem("academy_access_token") ||
          sessionStorage.getItem("academy_access_token");
        if (url && key && token) {
          const r = await fetch(`${url}/rest/v1/rpc/gifts_access`, {
            method: "POST",
            headers: { apikey: key, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: "{}",
            cache: "no-store",
          });
          if (r.ok) {
            const j = await r.json();
            next = { admin: !!j?.admin, visible: !!j?.visible, ready: true };
          }
        }
      } catch {
        /* تبقى مخفية */
      }
      if (!off) setState(next);
    })();
    return () => {
      off = true;
    };
  }, []);

  return state;
}

export const canSeeGifts = (a: GiftsAccess) => a.admin || a.visible;
