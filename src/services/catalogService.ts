import AsyncStorage from "@react-native-async-storage/async-storage";

import { CLOTHING_PHOTO_BUCKET, CLOTHING_TABLE, SUPABASE_CONFIGURED, supabase } from "../config/supabaseConfig";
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

export const SEED_CATALOG: ClothingItem[] = [
  seed(0, { id: "seed-suit-festive", photoUri: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80", price: 2199, category: "ladies_suit", tags: ["unstitched_cloth", "women", "new_arrival"] }),
  seed(1, { id: "seed-shirt-kids-ready", photoUri: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80", price: 549, category: "shirt", tags: ["readymade", "kids", "new_arrival"] }),
  seed(2, { id: "seed-pant-men-ready", photoUri: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80", price: 1199, category: "pant", tags: ["readymade", "men", "new_arrival"] }),
  seed(3, { id: "seed-saree-banarasi", photoUri: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80", price: 3490, category: "saree", tags: ["women", "new_arrival"] }),
  seed(4, { id: "seed-saree-cotton", photoUri: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80", price: 890, category: "saree", tags: ["women"] }),
  seed(5, { id: "seed-pant-men-cloth", photoUri: "https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=900&q=80", price: 650, category: "pant", tags: ["unstitched_cloth", "men"] }),
  seed(6, { id: "seed-pant-kids-cloth", photoUri: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=900&q=80", price: 420, category: "pant", tags: ["unstitched_cloth", "kids"] }),
  seed(7, { id: "seed-pant-kids-ready", photoUri: "https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?auto=format&fit=crop&w=900&q=80", price: 699, category: "pant", tags: ["readymade", "kids"] }),
  seed(8, { id: "seed-shirt-men-cloth", photoUri: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80", price: 480, category: "shirt", tags: ["unstitched_cloth", "men"] }),
  seed(9, { id: "seed-shirt-men-ready", photoUri: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80", price: 899, category: "shirt", tags: ["readymade", "men"] }),
  seed(10, { id: "seed-shirt-kids-cloth", photoUri: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=80", price: 350, category: "shirt", tags: ["unstitched_cloth", "kids"] }),
  seed(11, { id: "seed-suit-daily", photoUri: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80", price: 1450, category: "ladies_suit", tags: ["unstitched_cloth", "women"] }),
];

export interface CatalogRepository {
  loadCatalog(): Promise<ClothingItem[]>;
  addItem(input: NewClothingItem): Promise<ClothingItem>;
  updateItem(item: ClothingItem): Promise<ClothingItem>;
  deleteItem(id: string): Promise<void>;
  resetCatalog(): Promise<ClothingItem[]>;
  subscribeCatalog?(listener: (items: ClothingItem[]) => void): () => void;
}

interface ClothingRow {
  id: string;
  photo_url: string;
  price: number;
  category: ClothingItem["category"];
  tags: TagId[];
  created_at: number;
}

function byNewest(items: ClothingItem[]): ClothingItem[] {
  return [...items].sort((a, b) => b.createdAt - a.createdAt);
}

function uniqueTags(tags: TagId[]): TagId[] {
  return [...new Set(tags)];
}

function rowToItem(row: ClothingRow): ClothingItem {
  return {
    id: row.id,
    photoUri: row.photo_url,
    price: row.price,
    category: row.category,
    tags: uniqueTags(row.tags ?? []),
    createdAt: row.created_at,
  };
}

function itemToRow(item: ClothingItem): Omit<ClothingRow, "id" | "created_at"> & { id: string; created_at: number } {
  return {
    id: item.id,
    photo_url: item.photoUri,
    price: item.price,
    category: item.category,
    tags: uniqueTags(item.tags),
    created_at: item.createdAt,
  };
}

async function readStored(): Promise<ClothingItem[] | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.CATALOG);
  if (raw == null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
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

async function uploadPhoto(photoUri: string, itemId: string): Promise<string> {
  if (!supabase || /^https?:\/\//i.test(photoUri)) return photoUri;
  const response = await fetch(photoUri);
  if (!response.ok) throw new Error("Could not read the selected photo.");
  const bytes = await response.arrayBuffer();
  const path = `items/${itemId}.jpg`;
  const { error } = await supabase.storage.from(CLOTHING_PHOTO_BUCKET).upload(path, bytes, {
    contentType: "image/jpeg",
    upsert: true,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(CLOTHING_PHOTO_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

async function localLoadCatalog(): Promise<ClothingItem[]> {
  const stored = await readStored();
  if (stored == null) {
    const seeded = byNewest(SEED_CATALOG);
    await writeStored(seeded);
    return seeded;
  }
  return byNewest(stored);
}

async function cloudLoadCatalog(): Promise<ClothingItem[]> {
  if (!supabase) return localLoadCatalog();
  const { data, error } = await supabase
    .from(CLOTHING_TABLE)
    .select("id,photo_url,price,category,tags,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as ClothingRow[]).map(rowToItem);
}

async function cloudAddItem(input: NewClothingItem): Promise<ClothingItem> {
  if (!supabase) {
    const current = (await readStored()) ?? [];
    const item: ClothingItem = { id: createId(), ...input, tags: uniqueTags(input.tags), createdAt: Date.now() };
    await writeStored(byNewest([item, ...current]));
    return item;
  }
  const item: ClothingItem = { id: createId(), ...input, tags: uniqueTags(input.tags), createdAt: Date.now() };
  item.photoUri = await uploadPhoto(item.photoUri, item.id);
  const { error } = await supabase.from(CLOTHING_TABLE).insert(itemToRow(item));
  if (error) throw error;
  return item;
}

async function cloudUpdateItem(item: ClothingItem): Promise<ClothingItem> {
  if (!supabase) {
    const current = (await readStored()) ?? [];
    const saved = { ...item, tags: uniqueTags(item.tags) };
    await writeStored(byNewest(current.map((existing) => (existing.id === saved.id ? saved : existing))));
    return saved;
  }
  const saved = { ...item, tags: uniqueTags(item.tags) };
  saved.photoUri = await uploadPhoto(saved.photoUri, saved.id);
  const { error } = await supabase
    .from(CLOTHING_TABLE)
    .update(itemToRow(saved))
    .eq("id", saved.id);
  if (error) throw error;
  return saved;
}

async function cloudDeleteItem(id: string): Promise<void> {
  if (!supabase) {
    const current = (await readStored()) ?? [];
    await writeStored(current.filter((item) => item.id !== id));
    return;
  }
  const { error } = await supabase.from(CLOTHING_TABLE).delete().eq("id", id);
  if (error) throw error;
  await supabase.storage.from(CLOTHING_PHOTO_BUCKET).remove([`items/${id}.jpg`]);
}

async function cloudResetCatalog(): Promise<ClothingItem[]> {
  if (!supabase) {
    const seeded = byNewest(SEED_CATALOG);
    await writeStored(seeded);
    return seeded;
  }
  const { error: deleteError } = await supabase.from(CLOTHING_TABLE).delete().neq("id", "");
  if (deleteError) throw deleteError;
  const rows = await Promise.all(SEED_CATALOG.map(async (item) => itemToRow({ ...item, createdAt: item.createdAt })));
  const { error } = await supabase.from(CLOTHING_TABLE).insert(rows);
  if (error) throw error;
  return cloudLoadCatalog();
}

export const catalogRepository: CatalogRepository = {
  loadCatalog: () => (SUPABASE_CONFIGURED ? cloudLoadCatalog() : localLoadCatalog()),
  addItem: cloudAddItem,
  updateItem: cloudUpdateItem,
  deleteItem: cloudDeleteItem,
  resetCatalog: cloudResetCatalog,
  subscribeCatalog(listener) {
    if (!SUPABASE_CONFIGURED || !supabase) {
      return () => undefined;
    }
    const client = supabase;
    const channel = client
      .channel("clothing-catalog-live")
      .on("postgres_changes", { event: "*", schema: "public", table: CLOTHING_TABLE }, () => {
        void cloudLoadCatalog().then(listener).catch(() => undefined);
      })
      .subscribe();
    return () => {
      void client.removeChannel(channel);
    };
  },
};
