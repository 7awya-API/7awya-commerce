import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { useLanguage } from "@/hooks/use-language";

export function AIShopping() {
  const { lang } = useLanguage();
  const [prompt, setPrompt] = useState("");

  const onSubmit = () => {
    alert(lang === "ar" ? `البحث عن: ${prompt}` : `Searching for: ${prompt}`);
  };

  return (
    <section
      aria-label={lang === "ar" ? "التسوق المدعوم بالذكاء الاصطناعي" : "AI Shopping Section"}
      className="mx-auto max-w-4xl rounded-3xl border border-hairline bg-card p-10 shadow-soft"
    >
      <h2 className="mb-6 text-2xl font-bold">
        {lang === "ar" ? "تسوق مع مساعد الذكاء الاصطناعي" : "Shop with AI Assistant"}
      </h2>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Input
          type="text"
          placeholder={lang === "ar" ? "اكتب ما تبحث عنه..." : "Type what you're looking for..."}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="flex-1 rounded-lg"
          aria-label={lang === "ar" ? "مدخل البحث بالذكاء الاصطناعي" : "AI search input"}
        />
        <Button onClick={onSubmit} size="lg" className="rounded-lg">
          {lang === "ar" ? "ابحث" : "Search"}
        </Button>
      </div>
    </section>
  );
}
