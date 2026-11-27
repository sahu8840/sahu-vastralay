import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "../config/shopConfig";
import {
  type ClothingItem,
  type NewClothingItem,
  type TagId,
  isClothingItem,
} from "../types/models";

const DAY = 24 * 60 * 60 * 1000;
const ANCHOR = Date.UTC(2026, 10, 20);

function seed(offsetDays: number, item: Omit<ClothingItem, "createdAt">): ClothingItem {
  return { ...item, createdAt: ANCHOR - offsetDays * DAY };
}

const SEED_CATALOG: ClothingItem[] = [
  seed(0, {
    id: "seed-suit-festive",
    photoUri:
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80",
    price: 2199,
    category: "ladies_suit",
    tags: ["unstitched_cloth", "women", "new_arrival"],
  }),
  seed(1, {
    id: "seed-shirt-kids-ready",
    photoUri:
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80",
    price: 549,
    category: "shirt",
    tags: ["readymade", "kids", "new_arrival"],
  }),
  seed(2, {
    id: "seed-pant-men-ready",
    photoUri:
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80",
    price: 1199,
    category: "pant",
    tags: ["readymade", "men", "new_arrival"],
  }),
  seed(3, {
    id: "seed-saree-banarasi",
    photoUri:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80",
    price: 3490,
    category: "saree",
    tags: ["women", "new_arrival"],
  }),
  seed(4, {
    id: "seed-saree-cotton",
    photoUri:
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80",
    price: 890,
    category: "saree",
    tags: ["women"],
  }),
  seed(5, {
    id: "seed-pant-men-cloth",
    photoUri:
      "https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=900&q=80",
    price: 650,
    category: "pant",
    tags: ["unstitched_cloth", "men"],
  }),
  seed(6, {
    id: "seed-pant-kids-cloth",
    photoUri:
      "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=900&q=80",
    price: 420,
    category: "pant",
    tags: ["unstitched_cloth", "kids"],
  }),
  seed(7, {
    id: "seed-pant-kids-ready",
    photoUri:
      "https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?auto=format&fit=crop&w=900&q=80",
    price: 699,
    category: "pant",
    tags: ["readymade", "kids"],
  }),
  seed(8, {
    id: "seed-shirt-men-cloth",
    photoUri:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80",
    price: 480,
    category: "shirt",
    tags: ["unstitched_cloth", "men"],
  }),
  seed(9, {
    id: "seed-shirt-men-ready",
    photoUri:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
    price: 899,
    category: "shirt",
    tags: ["readymade", "men"],
  }),
  seed(10, {
    id: "seed-shirt-kids-cloth",
    photoUri:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=80",
    price: 350,
    category: "shirt",
    tags: ["unstitched_cloth", "kids"],
  }),
  seed(11, {
    id: "seed-suit-daily",
    photoUri:
      "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80",
    price: 1450,
    category: "ladies_suit",
    tags: ["unstitched_cloth", "women"],
  }),
];

export interface CatalogRepository {
  loadCatalog(): Promise<ClothingItem[]>;
  addItem(input: NewClothingItem): Promise<ClothingItem>;
  updateItem(item: ClothingItem): Promise<ClothingItem>;
  deleteItem(id: string): Promise<void>;
  resetCatalog(): Promise<ClothingItem[]>;
}

function byNewest(items: ClothingItem[]): ClothingItem[] {
  return [...items].sort((a, b) => b.createdAt - a.createdAt);
}

function uniqueTags(tags: TagId[]): TagId[] {
  return [...new Set(tags)];
}

async function readStored(): Promise<ClothingItem[] | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.CATALOG);
  if (raw == null) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isClothingItem);
  } catch {
    return [];
  }
}

async function writeStored(items: ClothingItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.CATALOG, JSON.stringify(items));
}

function createId(): string {
  return `item-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

export const catalogRepository: CatalogRepository = {
  async loadCatalog() {
    const stored = await readStored();
    if (stored == null) {
      const seeded = byNewest(SEED_CATALOG);
      await writeStored(seeded);
      return seeded;
    }
    return byNewest(stored);
  },

  async addItem(input) {
    const current = (await readStored()) ?? [];
    const item: ClothingItem = {
      id: createId(),
      photoUri: input.photoUri,
      price: input.price,
      category: input.category,
      tags: uniqueTags(input.tags),
      createdAt: Date.now(),
    };
    const next = byNewest([item, ...current]);
    await writeStored(next);
    return item;
  },

  async updateItem(item) {
    const current = (await readStored()) ?? [];
    const nextItem: ClothingItem = { ...item, tags: uniqueTags(item.tags) };
    const next = byNewest(current.map((existing) => (existing.id === item.id ? nextItem : existing)));
    await writeStored(next);
    return nextItem;
  },

  async deleteItem(id) {
    const current = (await readStored()) ?? [];
    await writeStored(current.filter((item) => item.id !== id));
  },

  async resetCatalog() {
    const seeded = byNewest(SEED_CATALOG);
    await writeStored(seeded);
    return seeded;
  },
};
