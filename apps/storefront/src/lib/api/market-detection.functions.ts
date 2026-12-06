import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { COUNTRIES } from "@/lib/commerce/markets";

/** Resolve a display-market hint from Cloudflare's edge IP country header.
 * This is a personalization hint only; it never affects price or checkout authority.
 */
export const getMarketFromEdge = createServerFn({ method: "GET" }).handler(() => {
  const countryCode = getRequest().headers.get("cf-ipcountry")?.trim().toUpperCase();
  if (!countryCode || !/^[A-Z]{2}$/.test(countryCode)) return null;
  return COUNTRIES.some((country) => country.code === countryCode) ? countryCode : null;
});
