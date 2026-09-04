export const HANA_AI_URL = "https://garhy-gpt-oss-cloud.vercel.app/";
export const HANA_OPEN_EVENT = "gt:hana-open";

/**
 * Primary Hana entry point. The real assistant is deployed as its own
 * production application, so storefront triggers navigate to that canonical
 * surface instead of opening the legacy in-store panel.
 */
export function openHanaPanel(): void {
  if (typeof window === "undefined") return;
  window.location.assign(HANA_AI_URL);
}

/**
 * Backward-compatible hook for integrations that still explicitly request the
 * legacy storefront panel. Primary storefront navigation does not call this.
 */
export function openLegacyHanaPanel(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(HANA_OPEN_EVENT));
}
