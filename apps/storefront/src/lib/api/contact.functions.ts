import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { authGuardRateLimit } from "@/lib/rate-limit";

export const getProtectedContactDirectory = createServerFn({ method: "GET" })
  .middleware([authGuardRateLimit, requireSupabaseAuth])
  .handler(async () => {
    const {
      CONTACT_DEPARTMENTS,
      PRIMARY_PHONE_E164,
      PRIMARY_WHATSAPP,
    } = await import("@/lib/contact-directory");

    return {
      phone: {
        href: `tel:${PRIMARY_PHONE_E164}`,
        title: { ar: "الهاتف الرسمي", en: "Official phone" },
      },
      whatsapp: {
        href: `https://wa.me/${PRIMARY_WHATSAPP}`,
        title: { ar: "WhatsApp", en: "WhatsApp" },
      },
      departments: CONTACT_DEPARTMENTS.map((department) => ({
        key: department.key,
        href: `mailto:${department.email}`,
        title: department.title,
        systemOnly: department.systemOnly,
      })),
    };
  });
