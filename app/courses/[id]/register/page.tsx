-- =========================================================
-- إرسال طلب تسجيل + إيصال سداد بصورة آمنة
-- =========================================================

create or replace function public.submit_course_payment(
  p_course_id uuid,
  p_package_id uuid,
  p_receipt_file_path text,
  p_receipt_file_name text,
  p_payment_date date default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_registration_id uuid;
  v_price numeric(10,2);
  v_course_exists boolean;
begin

  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception 'يجب تسجيل الدخول أولاً';
  end if;

  select exists (
    select 1
    from public.courses
    where id = p_course_id
      and status = 'published'
      and is_visible = true
      and registration_open = true
  )
  into v_course_exists;

  if not v_course_exists then
    raise exception 'الدورة غير متاحة للتسجيل حالياً';
  end if;

  select price
  into v_price
  from public.course_packages
  where id = p_package_id
    and course_id = p_course_id
    and is_active = true;

  if v_price is null then
    raise exception 'الباقة غير صحيحة أو غير متاحة';
  end if;

  if exists (
    select 1
    from public.course_registrations
    where course_id = p_course_id
      and trainee_id = v_user_id
      and registration_status not in ('rejected', 'cancelled')
  ) then
    raise exception 'لديك طلب تسجيل سابق لهذه الدورة';
  end if;

  insert into public.course_registrations (
    course_id,
    trainee_id,
    package_id,
    registration_status,
    payment_status,
    amount_due
  )
  values (
    p_course_id,
    v_user_id,
    p_package_id,
    'payment_uploaded',
    'receipt_uploaded',
    v_price
  )
  returning id into v_registration_id;

  insert into public.payment_receipts (
    registration_id,
    trainee_id,
    amount,
    receipt_file_path,
    receipt_file_name,
    payment_date,
    status
  )
  values (
    v_registration_id,
    v_user_id,
    v_price,
    p_receipt_file_path,
    p_receipt_file_name,
    p_payment_date,
    'uploaded'
  );

  return v_registration_id;

end;
$$;

grant execute on function public.submit_course_payment(
  uuid,
  uuid,
  text,
  text,
  date
)
to authenticated;
