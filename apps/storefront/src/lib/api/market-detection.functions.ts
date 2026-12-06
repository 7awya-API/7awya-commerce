import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { COUNTRIES } from "@/lib/commerce/markets";

/** Resolve a display-market hint from Cloudflare edge IP country metadata.
 * This is a personalization hint only; it never affects price or checkout authority.
 */
export const getMarketFromEdge = createServerFn({ method: "GET" }).handler(() => {
  const request = getRequest() as Request & { cf?: { country?: string | null } };
  const countryCode = (request.cf?.country ?? request.headers.get("cf-ipcountry"))
    ?.trim()
    .toUpperCase();
  if (!countryCode || !/^[A-Z]{2}$/.test(countryCode)) return null;
  return COUNTRIES.some((country) => country.code === countryCode) ? countryCode : null;
});
