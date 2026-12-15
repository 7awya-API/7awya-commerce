import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { COUNTRIES } from "@/lib/commerce/markets";

const MARKET_PREFERENCE_COOKIE = "gt_market_country";
const LANGUAGE_PREFERENCE_COOKIE = "gt_ui_language";

function readCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("cookie") ?? "";
  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      return part.slice(separator + 1).trim();
    }
  }
  return null;
}

function isMarketCountry(code: string | null): code is string {
  return Boolean(
    code && /^[A-Z]{2}$/.test(code) && COUNTRIES.some((country) => country.code === code),
  );
}

function countryFromRequest(request: Request & { cf?: { country?: string | null } }) {
  const preferredCountry =
    readCookie(request, MARKET_PREFERENCE_COOKIE)?.trim().toUpperCase() ?? null;
  if (isMarketCountry(preferredCountry)) return preferredCountry;

  const edgeCountry =
    (request.cf?.country ?? request.headers.get("cf-ipcountry"))?.trim().toUpperCase() ?? null;
  return isMarketCountry(edgeCountry) ? edgeCountry : null;
}

/** Resolve a display-market hint from Cloudflare edge metadata or the saved market.
 * This is a personalization hint only; it never affects price or checkout authority.
 */
export const getMarketFromEdge = createServerFn({ method: "GET" }).handler(() => {
  const request = getRequest() as Request & {
    cf?: { country?: string | null };
  };
  return countryFromRequest(request);
});

/** Resolve the first HTML locale and market together from the same request.
 * The result seeds both the request-scoped i18n instance and CommerceProvider,
 * preventing language and market reflow after the first paint.
 */
export type InitialStorefrontPreferences = {
  locale: string;
  countryCode: string;
};

function countryFromAcceptLanguage(request: Request): string | null {
  const acceptedLanguages = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((item) => item.split(";")[0]?.trim())
    .filter((item): item is string => Boolean(item));

  for (const acceptedLanguage of acceptedLanguages) {
    const suffix = acceptedLanguage.toUpperCase().split("-").at(-1) ?? "";
    const country = COUNTRIES.find((item) => item.code === suffix);
    if (country) return country.code;
  }

  return null;
}

export const getInitialStorefrontPreferences = createServerFn({
  method: "GET",
}).handler(() => {
  const request = getRequest() as Request & {
    cf?: { country?: string | null };
  };
  const explicitLanguage = readCookie(request, LANGUAGE_PREFERENCE_COOKIE)?.trim().toLowerCase();
  const countryCode = countryFromRequest(request) ?? countryFromAcceptLanguage(request) ?? "SA";
  const locale =
    explicitLanguage === "ar" || explicitLanguage === "en"
      ? explicitLanguage
      : (COUNTRIES.find((country) => country.code === countryCode)?.uiLocale ?? "ar-SA");

  return { locale, countryCode } satisfies InitialStorefrontPreferences;
});
