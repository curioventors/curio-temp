import { cache } from "react";
import * as db from "@/lib/db";

// Keeps public page data in memory for a minute, so most visits skip the database.
// Admin, checkout and order code read from "@/lib/db" directly and are never cached.
const TTL_MS = 60_000;
const store = new Map<string, { at: number; value: unknown }>();

async function remember<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value as T;
  const value = await load();
  store.set(key, { at: Date.now(), value });
  return value;
}

export const getSiteSettings = cache(() => remember("settings", db.getSiteSettings));
export const listCategories = () => remember("categories", db.listCategories);
export const listWorkshops = () => remember("workshops", () => db.listWorkshops());
export const listGalleryItems = () => remember("gallery", () => db.listGalleryItems());
export const listProducts = (options?: Parameters<typeof db.listProducts>[0]) =>
  remember(`products:${JSON.stringify(options ?? {})}`, () => db.listProducts(options));
