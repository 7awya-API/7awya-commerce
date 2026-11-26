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

const CUSTOMER_AVATAR_SPRITE = "/assets/avatars/hawiya-avatars-sprite.webp";

export const CUSTOMER_AVATARS: readonly CustomerAvatar[] = [
  { id: "portrait-01", src: CUSTOMER_AVATAR_SPRITE, spriteIndex: 0 },
  { id: "portrait-02", src: CUSTOMER_AVATAR_SPRITE, spriteIndex: 1 },
  { id: "portrait-03", src: CUSTOMER_AVATAR_SPRITE, spriteIndex: 2 },
  { id: "portrait-04", src: CUSTOMER_AVATAR_SPRITE, spriteIndex: 3 },
  { id: "portrait-05", src: CUSTOMER_AVATAR_SPRITE, spriteIndex: 4 },
  { id: "portrait-06", src: CUSTOMER_AVATAR_SPRITE, spriteIndex: 5 },
] as const;

const AVATAR_IDS = new Set<string>(CUSTOMER_AVATARS.map((avatar) => avatar.id));

export function isCustomerAvatarId(value: unknown): value is CustomerAvatarId {
  return typeof value === "string" && AVATAR_IDS.has(value);
}

export function resolveCustomerAvatar(value: unknown): CustomerAvatar | null {
  if (!isCustomerAvatarId(value)) return null;
  return CUSTOMER_AVATARS.find((avatar) => avatar.id === value) ?? null;
}
