
        <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-[#657487]">
          <div className="flex items-center gap-2">
            <CalendarDays
              size={15}
              className="text-[#b88739]"
            />

            {formatDate(
              course.start_at
            )}
          </div>

          <div className="flex items-center gap-2">
            <Clock3
              size={15}
              className="text-[#b88739]"
            />

            {course.training_hours
              ? `${course.training_hours} ساعة`
              : "—"}
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span>
              نسبة الإنجاز
            </span>

            <span className="font-bold text-[#a8752e]">
              {progress}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-[#eee8df]">
            <div
              className="h-full rounded-full bg-[#b88739]"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(
                    0,
                    progress
                  )
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Link
            href={`/courses/${course.id}/content`}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#102f4c] px-4 py-3 text-sm font-bold text-white"
          >
            <PlayCircle
              size={17}
            />

            متابعة الدورة
          </Link>

          <Link
            href={`/courses/${course.id}`}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#ded5c7] px-4 py-3 text-sm font-bold"
          >
            التفاصيل
          </Link>
        </div>

        {course.certificate_enabled &&
          progress >= 100 && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-3 text-sm font-bold text-[#34825d]">
              <CheckCircle2
                size={17}
              />

              مكتملة — مؤهلة لمراجعة الشهادة
            </div>
          )}

        <input
          type="hidden"
          value={
            registration.id
          }
          readOnly
        />
      </div>
    </article>
  );
}

function FutureFeature({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eee3d3] bg-white p-5 shadow-sm">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eddf] text-[#b88739]">
        {icon}
      </span>

      <h3 className="mt-4 font-bold">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-7 text-[#758397]">
        {text}
      </p>
    </div>
  );
}
