export const HANA_OPEN_EVENT = "gt:hana-open";

export function openHanaPanel(): void {
  window.dispatchEvent(new Event(HANA_OPEN_EVENT));
}
