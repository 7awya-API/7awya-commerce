export const HANA_AI_URL = "/hana";
export const HANA_OPEN_EVENT = "gt:hana-open";

/**
 * Primary Hana entry point. The real assistant is exposed through the
 * canonical GARHY TECH namespace and proxied by the production edge.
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
