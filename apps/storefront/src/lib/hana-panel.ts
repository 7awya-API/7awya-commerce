export const HANA_AI_URL = "/hana";
export const HANA_OPEN_EVENT = "gt:hana-open";

/**
 * Navigate to the canonical first-party Hana route.
 */
export function openHanaPanel(): void {
  if (typeof window === "undefined") return;
  window.location.assign(HANA_AI_URL);
}

/**
 * Backward-compatible hook for integrations that explicitly need the legacy panel.
 */
export function openLegacyHanaPanel(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(HANA_OPEN_EVENT));
}
