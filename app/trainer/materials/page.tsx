import TrainerContentList from "@/components/TrainerContentList";

export default function TrainerMaterialsPage() {
  return (
    <TrainerContentList
      filesOnly
      title="المواد التدريبية"
      subtitle="الملفات فقط (PDF وWord وعروض وملفات مضغوطة). للرفع أو الحذف افتحي إدارة محتوى الدورة."
    />
  );
}
