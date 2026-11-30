export type CustomerAvatarId =
  | "portrait-01"
  | "portrait-02"
  | "portrait-03"
  | "portrait-04"
  | "portrait-05"
  | "portrait-06";

export type CustomerAvatar = {
  id: CustomerAvatarId;
  src: string;
  spriteIndex: number;
};

export const CUSTOMER_AVATARS: readonly CustomerAvatar[] = [
  { id: "portrait-01", src: "/assets/avatars/hawiya-01.webp" },
  { id: "portrait-02", src: "/assets/avatars/hawiya-02.webp" },
  { id: "portrait-03", src: "/assets/avatars/hawiya-03.webp" },
  { id: "portrait-04", src: "/assets/avatars/hawiya-04.webp" },
  { id: "portrait-05", src: "/assets/avatars/hawiya-05.webp" },
  { id: "portrait-06", src: "/assets/avatars/hawiya-06.webp" },
] as const;

const AVATAR_IDS = new Set<string>(CUSTOMER_AVATARS.map((avatar) => avatar.id));

export function isCustomerAvatarId(value: unknown): value is CustomerAvatarId {
  return typeof value === "string" && AVATAR_IDS.has(value);
}

export function resolveCustomerAvatar(value: unknown): CustomerAvatar | null {
  if (!isCustomerAvatarId(value)) return null;
  return CUSTOMER_AVATARS.find((avatar) => avatar.id === value) ?? null;
}
