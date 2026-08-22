export type CustomerAvatarId =
  | "gt-orbit"
  | "gt-nova"
  | "gt-pulse"
  | "gt-cyber"
  | "gt-lumen"
  | "hana-ai";

export type CustomerAvatar = {
  id: CustomerAvatarId;
  src: string;
  labelAr: string;
  labelEn: string;
};

export const CUSTOMER_AVATARS: readonly CustomerAvatar[] = [
  {
    id: "gt-orbit",
    src: "/assets/avatars/gt-orbit.svg",
    labelAr: "أوربت",
    labelEn: "Orbit",
  },
  {
    id: "gt-nova",
    src: "/assets/avatars/gt-nova.svg",
    labelAr: "نوفا",
    labelEn: "Nova",
  },
  {
    id: "gt-pulse",
    src: "/assets/avatars/gt-pulse.svg",
    labelAr: "بالس",
    labelEn: "Pulse",
  },
  {
    id: "gt-cyber",
    src: "/assets/avatars/gt-cyber.svg",
    labelAr: "سايبر",
    labelEn: "Cyber",
  },
  {
    id: "gt-lumen",
    src: "/assets/avatars/gt-lumen.svg",
    labelAr: "لومن",
    labelEn: "Lumen",
  },
  {
    id: "hana-ai",
    src: "/assets/hana-ai-nav-96.svg",
    labelAr: "Hana AI",
    labelEn: "Hana AI",
  },
] as const;

const AVATAR_IDS = new Set<string>(CUSTOMER_AVATARS.map((avatar) => avatar.id));

export function isCustomerAvatarId(value: unknown): value is CustomerAvatarId {
  return typeof value === "string" && AVATAR_IDS.has(value);
}

export function resolveCustomerAvatar(value: unknown): CustomerAvatar | null {
  if (!isCustomerAvatarId(value)) return null;
  return CUSTOMER_AVATARS.find((avatar) => avatar.id === value) ?? null;
}
