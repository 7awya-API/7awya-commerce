import { ContactButtons } from "@/components/common/contact-buttons";
import { useLanguage } from "@/hooks/use-language";

export function ContactCenter() {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  return (
    <section className="border-t border-hairline bg-surface" data-contact-center>
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-brand">
            {ar ? "مركز التواصل" : "Contact center"}
          </p>
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            {ar ? "اختر القسم" : "Choose a department"}
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            {ar
              ? "اضغط على القسم المناسب وستُفتح رسالة جديدة مباشرة."
              : "Tap the right department to start a new message directly."}
          </p>
        </div>
        <ContactButtons className="mt-10" />
      </div>
    </section>
  );
}
