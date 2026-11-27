export type CategoryId = "saree" | "pant" | "shirt" | "ladies_suit";

export type TagId =
  | "unstitched_cloth"
  | "readymade"
  | "men"
  | "kids"
  | "women"
  | "new_arrival";

export interface ClothingItem {
  id: string;
  photoUri: string;
  price: number;
  category: CategoryId;
  tags: TagId[];
  createdAt: number;
}

export type NewClothingItem = Omit<ClothingItem, "id" | "createdAt">;

export type UserRole = "admin" | "user" | "anonymous";

export type Session =
  | { role: "admin"; name: string; mobile?: string }
  | { role: "user"; name: string; mobile?: string }
  | { role: "anonymous"; mobile?: string };

export const CATEGORY_IDS: CategoryId[] = ["saree", "pant", "shirt", "ladies_suit"];

export const TAG_IDS: TagId[] = [
  "unstitched_cloth",
  "readymade",
  "men",
  "kids",
  "women",
  "new_arrival",
];

const CATEGORY_SET: ReadonlySet<string> = new Set(CATEGORY_IDS);
const TAG_SET: ReadonlySet<string> = new Set(TAG_IDS);

export function formatInr(price: number): string {
  const amount = Number.isFinite(price) ? Math.round(price) : 0;
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === "string" && CATEGORY_SET.has(value);
}

export function isTagId(value: unknown): value is TagId {
  return typeof value === "string" && TAG_SET.has(value);
}

export function isClothingItem(value: unknown): value is ClothingItem {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.photoUri === "string" &&
    typeof record.price === "number" &&
    Number.isFinite(record.price) &&
    isCategoryId(record.category) &&
    Array.isArray(record.tags) &&
    record.tags.every(isTagId) &&
    typeof record.createdAt === "number"
  );
}

export function sortTags(tags: TagId[]): TagId[] {
  return [...tags].sort((a, b) => TAG_IDS.indexOf(a) - TAG_IDS.indexOf(b));
}
