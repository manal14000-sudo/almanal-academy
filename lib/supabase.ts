type MembershipRequestInput = {
  full_name: string;
  email: string;
  phone: string;
};

export async function submitMembershipRequest(
  data: MembershipRequestInput
) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("إعدادات Supabase غير مكتملة.");
  }

  const response = await fetch(
    `${supabaseUrl}/rest/v1/membership_requests`,
    {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        full_name: data.full_name.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        status: "pending",
      }),
    }
  );

  if (!response.ok) {
    let message = "حدث خطأ أثناء إرسال طلب العضوية.";

    try {
      const error = await response.json();

      if (error?.message) {
        message = error.message;
      }
    } catch {
      // نستخدم الرسالة الافتراضية
    }

    throw new Error(message);
  }

  return true;
}
