import { ContactButtons } from "@/components/common/contact-buttons";
import { useLanguage } from "@/hooks/use-language";

export function ContactDirectoryFooter() {
  const { locale } = useLanguage();
  const arabic = locale.startsWith("ar");

  return (
    <section
      className="border-t border-white/10 bg-[#050b14] text-white"
      style={{ backgroundColor: "#050b14" }}
      aria-labelledby="gt-global-contact-directory"
      data-contact-directory
      data-global-contact-directory
    >
      <div className="mx-auto max-w-5xl px-4 pt-9 pb-[calc(7rem_+_env(safe-area-inset-bottom))] sm:px-6 md:py-10 lg:px-8">
        <p className="text-[10px] font-black uppercase tracking-[0.24em] text-orange-300">
          HΛW¥Λ × GΛRH¥ TΞCH
        </p>
        <h2
          id="gt-global-contact-directory"
          className="mt-2 font-display text-xl font-black tracking-[-0.02em] text-white sm:text-2xl"
        >
          {arabic ? "تواصل معنا" : "Contact us"}
        </h2>
        <ContactButtons tone="dark" className="mt-5" />
      </div>
    </section>
  );
}
