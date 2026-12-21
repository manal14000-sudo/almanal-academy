import {
  BriefcaseBusiness,
  Globe,
  Lightbulb,
  PenTool,
  Presentation,
  Users,
} from "lucide-react";

const SERVICES = [
  {
    title: "تصميم الحقائب التدريبية",
    description: "حقيبة متكاملة: دليل المدرب والمتدرب والأنشطة والتقييم.",
    icon: BriefcaseBusiness,
    color: "#0f8a6d",
  },
  {
    title: "تصميم العروض التقديمية",
    description: "عروض واضحة وجذابة تخدم رسالتك وتشد جمهورك.",
    icon: Presentation,
    color: "#2f6fb0",
  },
  {
    title: "تصميم المواقع الإلكترونية",
    description: "مواقع ومنصات حديثة تعمل على الجوال والكمبيوتر.",
    icon: Globe,
    color: "#127f88",
  },
  {
    title: "تصميم الورش التدريبية",
    description: "ورش تفاعلية بأهداف وأنشطة ومخرجات محددة.",
    icon: Users,
    color: "#b9861f",
  },
  {
    title: "تصميم المبادرات",
    description: "من الفكرة إلى الخطة والهوية وقياس الأثر.",
    icon: Lightbulb,
    color: "#c0533d",
  },
  {
    title: "تصميم الشعارات",
    description: "شعار وهوية بصرية تعبّر عنك وتبقى في الذاكرة.",
    icon: PenTool,
    color: "#6b4fa0",
  },
];

export default function ServicesSection() {
  return (
    <section id="services" className="scroll-mt-24 bg-[var(--s1)] py-14 sm:py-16">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8">
          <span className="dive-depth">خدماتنا</span>
          <h2 className="dive-title mt-2 text-3xl sm:text-4xl">
            نصمم معك من الفكرة إلى الأثر
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => {
            const Icon = service.icon;

            return (
              <div
                key={service.title}
                className="group flex items-start gap-4 rounded-3xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-[0_18px_40px_-30px_rgba(29,53,64,0.6)] transition hover:-translate-y-1"
                style={{ borderTop: `4px solid ${service.color}` }}
              >
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-md transition group-hover:scale-105"
                  style={{ backgroundColor: service.color }}
                >
                  <Icon size={26} strokeWidth={1.8} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[var(--ink)]">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-7 text-[var(--mut)]">
                    {service.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
