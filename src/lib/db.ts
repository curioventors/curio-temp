import crypto from "crypto";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "./supabase";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_WORKSHOPS,
} from "./seed-data";
import type {
  AchievementsConfig,
  Category,
  ContactConfig,
  Enquiry,
  EnquiryStatus,
  EnquiryType,
  GalleryItem,
  HomepageContentConfig,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductSpec,
  SiteSettingsBundle,
  StoreConfig,
  Workshop,
} from "@/types";

const globalForSeed = globalThis as unknown as {
  __curioSupabaseSeedPromise?: Promise<void>;
  __curioSupabaseSeeded?: boolean;
};

function requireSupabase(): SupabaseClient {
  const client = getSupabaseAdminClient();
  if (!client) {
    throw new Error(
      "SUPABASE_NOT_CONFIGURED: Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return client;
}

async function ensureSeeded(client: SupabaseClient): Promise<void> {
  if (globalForSeed.__curioSupabaseSeeded) return;
  if (!globalForSeed.__curioSupabaseSeedPromise) {
    globalForSeed.__curioSupabaseSeedPromise = (async () => {
      const now = new Date().toISOString();

      // Settings are written last when seeding, so if they exist there is nothing to do.
      const { count: seeded } = await client
        .from("site_settings")
        .select("key", { count: "exact", head: true })
        .not("key", "like", "rl:%");
      if ((seeded ?? 0) > 0) {
        globalForSeed.__curioSupabaseSeeded = true;
        return;
      }

      const { count: catCount, error: catErr } = await client
        .from("categories")
        .select("id", { count: "exact", head: true });
      if (catErr) throw new Error(`Supabase categories check failed: ${catErr.message}`);

      if ((catCount ?? 0) === 0) {
        const { error } = await client.from("categories").insert(
          DEFAULT_CATEGORIES.map((c) => ({
            id: crypto.randomUUID(),
            name: c.name,
            slug: c.slug,
            description: c.description,
            sort_order: c.sortOrder,
            created_at: now,
          }))
        );
        if (error) throw new Error(`Failed seeding categories: ${error.message}`);
      }

      const { count: prodCount, error: prodErr } = await client
        .from("products")
        .select("id", { count: "exact", head: true });
      if (prodErr) throw new Error(`Supabase products check failed: ${prodErr.message}`);

      if ((prodCount ?? 0) === 0) {
        const { error } = await client.from("products").insert(
          DEFAULT_PRODUCTS.map((p) => ({
            id: crypto.randomUUID(),
            slug: p.slug,
            name: p.name,
            category_slug: p.categorySlug,
            short_description: p.shortDescription,
            description: p.description,
            price_inr: p.priceInr,
            stock: p.stock,
            is_sample_data: p.isSampleData,
            featured: p.featured,
            images_json: p.images,
            specs_json: p.specs,
            in_the_box_json: p.inTheBox,
            created_at: now,
            updated_at: now,
          }))
        );
        if (error) throw new Error(`Failed seeding products: ${error.message}`);
      }

      const { count: workshopCount, error: workshopErr } = await client
        .from("workshops")
        .select("id", { count: "exact", head: true });
      if (workshopErr) throw new Error(`Supabase workshops check failed: ${workshopErr.message}`);

      if ((workshopCount ?? 0) === 0) {
        const { error } = await client.from("workshops").insert(
          DEFAULT_WORKSHOPS.map((w) => ({
            id: crypto.randomUUID(),
            slug: w.slug,
            title: w.title,
            category: w.category,
            description: w.description,
            skills_json: w.skills,
            duration: w.duration,
            age_group: w.ageGroup,
            banner_url: w.bannerUrl,
            is_featured: w.isFeatured,
            sort_order: w.sortOrder,
            updated_at: now,
          }))
        );
        if (error) throw new Error(`Failed seeding workshops: ${error.message}`);
      }

      const { count: galleryCount, error: galleryErr } = await client
        .from("gallery_items")
        .select("id", { count: "exact", head: true });
      if (galleryErr) throw new Error(`Supabase gallery check failed: ${galleryErr.message}`);

      if ((galleryCount ?? 0) === 0) {
        const { error } = await client.from("gallery_items").insert(
          DEFAULT_GALLERY_ITEMS.map((g) => ({
            id: crypto.randomUUID(),
            title: g.title,
            caption: g.caption,
            event_category: g.eventCategory,
            image_url: g.imageUrl,
            is_placeholder: g.isPlaceholder,
            sort_order: g.sortOrder,
            created_at: now,
          }))
        );
        if (error) throw new Error(`Failed seeding gallery_items: ${error.message}`);
      }

      const { error: settingsErr } = await client.from("site_settings").upsert(
        [
          { key: "achievements", value_json: DEFAULT_SITE_SETTINGS.achievements, updated_at: now },
          { key: "homepage", value_json: DEFAULT_SITE_SETTINGS.homepage, updated_at: now },
          { key: "contact", value_json: DEFAULT_SITE_SETTINGS.contact, updated_at: now },
          { key: "store", value_json: DEFAULT_SITE_SETTINGS.store, updated_at: now },
        ],
        { onConflict: "key", ignoreDuplicates: true }
      );
      if (settingsErr) throw new Error(`Failed seeding site_settings: ${settingsErr.message}`);

      globalForSeed.__curioSupabaseSeeded = true;
    })().catch((err) => {
      globalForSeed.__curioSupabaseSeedPromise = undefined;
      throw err;
    });
  }
  await globalForSeed.__curioSupabaseSeedPromise;
}

function parseJsonb<T>(raw: unknown, fallback: T): T {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }
  return raw as T;
}

function mapCategory(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ""),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: String(row.created_at),
  };
}

function mapProduct(row: Record<string, unknown>): Product {
  const joinedCategory = row.categories as { name?: string } | null | undefined;
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    categorySlug: String(row.category_slug),
    categoryName: joinedCategory?.name
      ? String(joinedCategory.name)
      : row.category_name
      ? String(row.category_name)
      : undefined,
    shortDescription: String(row.short_description),
    description: String(row.description),
    priceInr: Number(row.price_inr),
    stock: Number(row.stock),
    isSampleData: Boolean(row.is_sample_data),
    featured: Boolean(row.featured),
    images: parseJsonb<string[]>(row.images_json, []),
    specs: parseJsonb<ProductSpec[]>(row.specs_json, []),
    inTheBox: parseJsonb<string[]>(row.in_the_box_json, []),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapWorkshop(row: Record<string, unknown>): Workshop {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category),
    description: String(row.description),
    skills: parseJsonb<string[]>(row.skills_json, []),
    duration: String(row.duration),
    ageGroup: String(row.age_group),
    bannerUrl: row.banner_url ? String(row.banner_url) : null,
    isFeatured: Boolean(row.is_featured),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: String(row.updated_at),
  };
}

function mapGalleryItem(row: Record<string, unknown>): GalleryItem {
  return {
    id: String(row.id),
    title: String(row.title),
    caption: String(row.caption ?? ""),
    eventCategory: String(row.event_category),
    imageUrl: row.image_url ? String(row.image_url) : null,
    isPlaceholder: Boolean(row.is_placeholder),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: String(row.created_at),
  };
}

function mapOrder(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    customerName: String(row.customer_name),
    phone: String(row.phone),
    email: String(row.email),
    address: String(row.address),
    city: String(row.city),
    state: String(row.state),
    pinCode: String(row.pin_code),
    paymentMethod: String(row.payment_method) as PaymentMethod,
    paymentStatus: String(row.payment_status) as PaymentStatus,
    orderStatus: String(row.order_status) as OrderStatus,
    subtotalInr: Number(row.subtotal_inr),
    shippingInr: Number(row.shipping_inr),
    totalInr: Number(row.total_inr),
    razorpayOrderId: row.razorpay_order_id ? String(row.razorpay_order_id) : null,
    razorpayPaymentId: row.razorpay_payment_id ? String(row.razorpay_payment_id) : null,
    razorpaySignature: row.razorpay_signature ? String(row.razorpay_signature) : null,
    items: parseJsonb<OrderItem[]>(row.items_json, []),
    notes: String(row.notes ?? ""),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapEnquiry(row: Record<string, unknown>): Enquiry {
  return {
    id: String(row.id),
    type: String(row.type) as EnquiryType,
    institutionName: String(row.institution_name ?? ""),
    contactPerson: String(row.contact_person),
    email: String(row.email),
    phone: String(row.phone),
    workshopInterest: String(row.workshop_interest ?? ""),
    message: String(row.message),
    status: String(row.status) as EnquiryStatus,
    createdAt: String(row.created_at),
  };
}

// Stops user input from acting as a wildcard in ilike filters.
// PostgREST also treats "*" as "%", so both are rejected.
function exactPattern(value: string): string | null {
  if (/[%*]/.test(value)) return null;
  return value.replace(/[\\_]/g, "\\$&");
}

// Compare-and-swap, so two simultaneous orders cannot overwrite each other's stock update.
async function decrementStock(client: SupabaseClient, productId: string, quantity: number) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: row, error } = await client
      .from("products").select("stock").eq("id", productId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) return;
    const { data, error: updateError } = await client
      .from("products")
      .update({ stock: Math.max(0, row.stock - quantity), updated_at: new Date().toISOString() })
      .eq("id", productId).eq("stock", row.stock)
      .select("id");
    if (updateError) throw new Error(updateError.message);
    if (data?.length) return;
  }
  console.error(`Stock update failed for product ${productId}`);
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `item-${Date.now()}`
  );
}

// =============================================================================
// CATEGORIES
// =============================================================================
export async function listCategories(): Promise<Category[]> {
  const client = getSupabaseAdminClient();
  if (!client) {
    const now = new Date().toISOString();
    return DEFAULT_CATEGORIES.map((c, idx) => ({
      ...c,
      id: `default-cat-${idx}`,
      createdAt: now,
    }));
  }
  await ensureSeeded(client);
  const { data, error } = await client
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapCategory(row as Record<string, unknown>));
}

export async function createCategory(input: {
  name: string;
  slug?: string;
  description?: string;
}): Promise<Category> {
  const client = requireSupabase();
  await ensureSeeded(client);
  const id = crypto.randomUUID();
  const slug = slugify(input.slug || input.name);
  const now = new Date().toISOString();

  const { data: maxRows } = await client
    .from("categories")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);
  const maxOrder = maxRows?.[0]?.sort_order ?? 0;

  const { data, error } = await client
    .from("categories")
    .insert({
      id,
      name: input.name.trim(),
      slug,
      description: (input.description || "").trim(),
      sort_order: Number(maxOrder) + 1,
      created_at: now,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapCategory(data as Record<string, unknown>);
}

export async function deleteCategory(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// =============================================================================
// PRODUCTS
// =============================================================================
export async function listProducts(filters?: {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc";
  featuredOnly?: boolean;
}): Promise<Product[]> {
  const client = getSupabaseAdminClient();
  if (!client) {
    const now = new Date().toISOString();
    const categoryMap = new Map(DEFAULT_CATEGORIES.map((c) => [c.slug, c.name]));
    let items: Product[] = DEFAULT_PRODUCTS.map((p, idx) => ({
      ...p,
      id: `default-prod-${idx}`,
      categoryName: categoryMap.get(p.categorySlug),
      createdAt: now,
      updatedAt: now,
    }));
    if (filters?.category && filters.category !== "all") {
      items = items.filter((p) => p.categorySlug === filters.category);
    }
    if (filters?.search?.trim()) {
      const term = filters.search.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.shortDescription.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      );
    }
    if (typeof filters?.minPrice === "number" && !Number.isNaN(filters.minPrice)) {
      items = items.filter((p) => p.priceInr >= filters.minPrice!);
    }
    if (typeof filters?.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
      items = items.filter((p) => p.priceInr <= filters.maxPrice!);
    }
    if (filters?.featuredOnly) {
      items = items.filter((p) => p.featured);
    }
    if (filters?.sort === "price_asc") items.sort((a, b) => a.priceInr - b.priceInr);
    if (filters?.sort === "price_desc") items.sort((a, b) => b.priceInr - a.priceInr);
    return items;
  }

  await ensureSeeded(client);
  let query = client.from("products").select("*, categories(name)");

  if (filters?.category && filters.category !== "all") {
    query = query.eq("category_slug", filters.category);
  }
  if (filters?.search?.trim()) {
    const safeTerm = filters.search.trim().replace(/[,%]/g, " ");
    query = query.or(
      `name.ilike.%${safeTerm}%,short_description.ilike.%${safeTerm}%,description.ilike.%${safeTerm}%`
    );
  }
  if (typeof filters?.minPrice === "number" && !Number.isNaN(filters.minPrice)) {
    query = query.gte("price_inr", filters.minPrice);
  }
  if (typeof filters?.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
    query = query.lte("price_inr", filters.maxPrice);
  }
  if (filters?.featuredOnly) {
    query = query.eq("featured", true);
  }

  if (filters?.sort === "price_asc") {
    query = query.order("price_inr", { ascending: true });
  } else if (filters?.sort === "price_desc") {
    query = query.order("price_inr", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapProduct(row as Record<string, unknown>));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const client = getSupabaseAdminClient();
  if (!client) {
    const all = await listProducts();
    return all.find((p) => p.slug === slug) ?? null;
  }
  await ensureSeeded(client);
  const { data, error } = await client
    .from("products")
    .select("*, categories(name)")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapProduct(data as Record<string, unknown>) : null;
}

export async function getProductById(id: string): Promise<Product | null> {
  const client = getSupabaseAdminClient();
  if (!client) {
    const all = await listProducts();
    return all.find((p) => p.id === id) ?? null;
  }
  await ensureSeeded(client);
  const { data, error } = await client
    .from("products")
    .select("*, categories(name)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapProduct(data as Record<string, unknown>) : null;
}

export async function createProduct(input: {
  name: string;
  slug?: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  priceInr: number;
  stock: number;
  isSampleData?: boolean;
  featured?: boolean;
  images: string[];
  specs: ProductSpec[];
  inTheBox: string[];
}): Promise<Product> {
  const client = requireSupabase();
  await ensureSeeded(client);
  const id = crypto.randomUUID();
  const baseSlug = slugify(input.slug || input.name);
  const { data: existing } = await client
    .from("products")
    .select("id")
    .eq("slug", baseSlug)
    .maybeSingle();
  const slug = existing ? `${baseSlug}-${id.slice(0, 5)}` : baseSlug;
  const now = new Date().toISOString();

  const { error } = await client.from("products").insert({
    id,
    slug,
    name: input.name.trim(),
    category_slug: input.categorySlug,
    short_description: input.shortDescription.trim(),
    description: input.description.trim(),
    price_inr: Math.max(0, Math.round(input.priceInr)),
    stock: Math.max(0, Math.round(input.stock)),
    is_sample_data: input.isSampleData !== false,
    featured: Boolean(input.featured),
    images_json: input.images.length ? input.images : ["/images/product-robotics-kit.jpg"],
    specs_json: input.specs,
    in_the_box_json: input.inTheBox,
    created_at: now,
    updated_at: now,
  });
  if (error) throw new Error(error.message);

  const created = await getProductById(id);
  if (!created) throw new Error("Failed to load created product.");
  return created;
}

export async function updateProduct(
  id: string,
  patch: Partial<{
    name: string;
    categorySlug: string;
    shortDescription: string;
    description: string;
    priceInr: number;
    stock: number;
    isSampleData: boolean;
    featured: boolean;
    images: string[];
    specs: ProductSpec[];
    inTheBox: string[];
  }>
): Promise<Product | null> {
  const client = requireSupabase();
  const existing = await getProductById(id);
  if (!existing) return null;
  const now = new Date().toISOString();

  const { error } = await client
    .from("products")
    .update({
      name: patch.name !== undefined ? patch.name.trim() : existing.name,
      category_slug: patch.categorySlug !== undefined ? patch.categorySlug : existing.categorySlug,
      short_description:
        patch.shortDescription !== undefined
          ? patch.shortDescription.trim()
          : existing.shortDescription,
      description:
        patch.description !== undefined ? patch.description.trim() : existing.description,
      price_inr:
        patch.priceInr !== undefined ? Math.max(0, Math.round(patch.priceInr)) : existing.priceInr,
      stock: patch.stock !== undefined ? Math.max(0, Math.round(patch.stock)) : existing.stock,
      is_sample_data:
        patch.isSampleData !== undefined ? patch.isSampleData : existing.isSampleData,
      featured: patch.featured !== undefined ? patch.featured : existing.featured,
      images_json: patch.images !== undefined ? patch.images : existing.images,
      specs_json: patch.specs !== undefined ? patch.specs : existing.specs,
      in_the_box_json: patch.inTheBox !== undefined ? patch.inTheBox : existing.inTheBox,
      updated_at: now,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  return getProductById(id);
}

export async function deleteProduct(id: string): Promise<boolean> {
  const client = requireSupabase();
  const { data, error } = await client.from("products").delete().eq("id", id).select("id");
  if (error) throw new Error(error.message);
  return (data?.length ?? 0) > 0;
}

// =============================================================================
// WORKSHOPS
// =============================================================================
export async function listWorkshops(): Promise<Workshop[]> {
  const client = getSupabaseAdminClient();
  if (!client) {
    const now = new Date().toISOString();
    return DEFAULT_WORKSHOPS.map((w, idx) => ({
      ...w,
      id: `default-workshop-${idx}`,
      updatedAt: now,
    }));
  }
  await ensureSeeded(client);
  const { data, error } = await client
    .from("workshops")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("title", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapWorkshop(row as Record<string, unknown>));
}

export async function updateWorkshop(
  id: string,
  patch: Partial<{
    title: string;
    category: string;
    description: string;
    skills: string[];
    duration: string;
    ageGroup: string;
    bannerUrl: string | null;
    isFeatured: boolean;
  }>
): Promise<Workshop | null> {
  const client = requireSupabase();
  const { data: row, error: fetchErr } = await client
    .from("workshops")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (fetchErr) throw new Error(fetchErr.message);
  if (!row) return null;

  const existing = mapWorkshop(row as Record<string, unknown>);
  const now = new Date().toISOString();

  const { data, error } = await client
    .from("workshops")
    .update({
      title: patch.title !== undefined ? patch.title.trim() : existing.title,
      category: patch.category !== undefined ? patch.category.trim() : existing.category,
      description:
        patch.description !== undefined ? patch.description.trim() : existing.description,
      skills_json: patch.skills !== undefined ? patch.skills : existing.skills,
      duration: patch.duration !== undefined ? patch.duration.trim() : existing.duration,
      age_group: patch.ageGroup !== undefined ? patch.ageGroup.trim() : existing.ageGroup,
      banner_url: patch.bannerUrl !== undefined ? patch.bannerUrl : existing.bannerUrl,
      is_featured: patch.isFeatured !== undefined ? patch.isFeatured : existing.isFeatured,
      updated_at: now,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapWorkshop(data as Record<string, unknown>);
}

export async function createWorkshop(input: {
  title: string;
  category: string;
  description: string;
  skills: string[];
  duration: string;
  ageGroup: string;
  bannerUrl?: string | null;
  isFeatured?: boolean;
}): Promise<Workshop> {
  const client = requireSupabase();
  await ensureSeeded(client);
  const id = crypto.randomUUID();
  const slug = `${slugify(input.title)}-${id.slice(0, 4)}`;
  const now = new Date().toISOString();

  const { data: maxRows } = await client
    .from("workshops")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);
  const maxOrder = maxRows?.[0]?.sort_order ?? 0;

  const { data, error } = await client
    .from("workshops")
    .insert({
      id,
      slug,
      title: input.title.trim(),
      category: input.category.trim(),
      description: input.description.trim(),
      skills_json: input.skills,
      duration: input.duration.trim(),
      age_group: input.ageGroup.trim(),
      banner_url: input.bannerUrl ?? null,
      is_featured: input.isFeatured !== false,
      sort_order: Number(maxOrder) + 1,
      updated_at: now,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapWorkshop(data as Record<string, unknown>);
}

// =============================================================================
// WORKSHOP GALLERY
// =============================================================================
export async function listGalleryItems(category?: string): Promise<GalleryItem[]> {
  const client = getSupabaseAdminClient();
  if (!client) {
    const now = new Date().toISOString();
    let items = DEFAULT_GALLERY_ITEMS.map((g, idx) => ({
      ...g,
      id: `default-gallery-${idx}`,
      createdAt: now,
    }));
    if (category && category !== "all") {
      items = items.filter((g) => g.eventCategory === category);
    }
    return items;
  }

  await ensureSeeded(client);
  let query = client
    .from("gallery_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (category && category !== "all") {
    query = query.eq("event_category", category);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapGalleryItem(row as Record<string, unknown>));
}

export async function createGalleryItem(input: {
  title: string;
  caption?: string;
  eventCategory: string;
  imageUrl: string | null;
}): Promise<GalleryItem> {
  const client = requireSupabase();
  await ensureSeeded(client);
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const { data: maxRows } = await client
    .from("gallery_items")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);
  const maxOrder = maxRows?.[0]?.sort_order ?? 0;

  const { data, error } = await client
    .from("gallery_items")
    .insert({
      id,
      title: input.title.trim(),
      caption: (input.caption || "").trim(),
      event_category: input.eventCategory.trim(),
      image_url: input.imageUrl,
      is_placeholder: !input.imageUrl,
      sort_order: Number(maxOrder) + 1,
      created_at: now,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapGalleryItem(data as Record<string, unknown>);
}

export async function deleteGalleryItem(id: string): Promise<boolean> {
  const client = requireSupabase();
  const { data, error } = await client.from("gallery_items").delete().eq("id", id).select("id");
  if (error) throw new Error(error.message);
  return (data?.length ?? 0) > 0;
}

// =============================================================================
// ORDERS
// =============================================================================
export async function createOrderRecord(input: {
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: PaymentMethod;
  items: { productId: string; quantity: number }[];
  notes?: string;
}): Promise<{ order: Order } | { error: string; status: number }> {
  const client = getSupabaseAdminClient();
  if (!client) {
    return {
      error: "Database is not configured. Set Supabase environment variables.",
      status: 503,
    };
  }

  const settings = await getSiteSettings();

  if (!input.items.length) {
    return { error: "Your cart is empty.", status: 400 };
  }

  const verifiedItems: OrderItem[] = [];
  const requestedQty = new Map<string, number>();
  let subtotalInr = 0;

  for (const reqItem of input.items) {
    const product = await getProductById(reqItem.productId);
    if (!product) {
      return { error: `Product not found: ${reqItem.productId}`, status: 404 };
    }
    const qty = Math.max(1, Math.floor(reqItem.quantity));
    const totalQty = (requestedQty.get(product.id) ?? 0) + qty;
    if (product.stock < totalQty) {
      return {
        error: `Insufficient stock for ${product.name}. Available: ${product.stock}.`,
        status: 409,
      };
    }
    requestedQty.set(product.id, totalQty);
    subtotalInr += product.priceInr * qty;
    verifiedItems.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceInr: product.priceInr,
      quantity: qty,
      image: product.images[0] || "/images/product-robotics-kit.jpg",
    });
  }

  const shippingInr =
    subtotalInr >= settings.store.freeShippingThresholdInr
      ? 0
      : settings.store.flatShippingInr;
  const totalInr = subtotalInr + shippingInr;

  const id = crypto.randomUUID();
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const orderNumber = `CV-${datePart}-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
  const now = new Date().toISOString();

  const paymentStatus: PaymentStatus = "pending_gateway";

  const { data, error } = await client
    .from("orders")
    .insert({
      id,
      order_number: orderNumber,
      customer_name: input.customerName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      address: input.address.trim(),
      city: input.city.trim(),
      state: input.state.trim(),
      pin_code: input.pinCode.trim(),
      payment_method: input.paymentMethod,
      payment_status: paymentStatus,
      order_status: "placed",
      subtotal_inr: subtotalInr,
      shipping_inr: shippingInr,
      total_inr: totalInr,
      razorpay_order_id: null,
      razorpay_payment_id: null,
      razorpay_signature: null,
      items_json: verifiedItems,
      notes: (input.notes || "").trim(),
      created_at: now,
      updated_at: now,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);

  return { order: mapOrder(data as Record<string, unknown>) };
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  const client = getSupabaseAdminClient();
  if (!client) return null;
  const pattern = exactPattern(orderNumber.trim());
  if (!pattern) return null;
  const { data, error } = await client
    .from("orders")
    .select("*")
    .ilike("order_number", pattern)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapOrder(data as Record<string, unknown>) : null;
}

export async function listOrders(filters?: { email?: string; phone?: string }): Promise<Order[]> {
  const client = getSupabaseAdminClient();
  if (!client) return [];

  let query = client.from("orders").select("*").order("created_at", { ascending: false });
  if (filters?.email?.trim()) {
    const pattern = exactPattern(filters.email.trim().toLowerCase());
    if (!pattern) return [];
    query = query.ilike("email", pattern);
  }
  if (filters?.phone?.trim()) {
    query = query.eq("phone", filters.phone.trim());
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapOrder(row as Record<string, unknown>));
}

export async function attachRazorpayOrder(
  orderNumber: string,
  razorpayOrderId: string
): Promise<Order | null> {
  const client = requireSupabase();
  const now = new Date().toISOString();
  const { data, error } = await client
    .from("orders")
    .update({
      razorpay_order_id: razorpayOrderId,
      payment_status: "awaiting_verification",
      updated_at: now,
    })
    .eq("order_number", orderNumber)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapOrder(data as Record<string, unknown>) : null;
}

export async function markOrderPaid(params: {
  orderNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<Order | null> {
  const client = requireSupabase();
  const existing = await getOrderByNumber(params.orderNumber);
  if (!existing) return null;
  const now = new Date().toISOString();

  // A repeat verification of a paid order changes nothing.
  if (existing.paymentStatus === "paid") return existing;

  const nextOrderStatus: OrderStatus =
    existing.orderStatus === "placed" ? "confirmed" : existing.orderStatus;

  const { data, error } = await client
    .from("orders")
    .update({
      payment_status: "paid",
      order_status: nextOrderStatus,
      razorpay_order_id: params.razorpayOrderId,
      razorpay_payment_id: params.razorpayPaymentId,
      razorpay_signature: params.razorpaySignature,
      updated_at: now,
    })
    .eq("order_number", existing.orderNumber)
    .neq("payment_status", "paid")
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return getOrderByNumber(existing.orderNumber);

  // Only the request that actually changed the order to "paid" reduces stock.
  for (const item of existing.items) {
    await decrementStock(client, item.productId, item.quantity);
  }
  return mapOrder(data as Record<string, unknown>);
}

export async function updateOrderStatus(
  orderNumber: string,
  patch: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
): Promise<Order | null> {
  const client = requireSupabase();
  const existing = await getOrderByNumber(orderNumber);
  if (!existing) return null;
  const now = new Date().toISOString();

  const { data, error } = await client
    .from("orders")
    .update({
      order_status: patch.orderStatus ?? existing.orderStatus,
      payment_status: patch.paymentStatus ?? existing.paymentStatus,
      updated_at: now,
    })
    .eq("order_number", existing.orderNumber)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapOrder(data as Record<string, unknown>) : null;
}

// =============================================================================
// ENQUIRIES
// =============================================================================
export async function createEnquiry(input: {
  type: EnquiryType;
  institutionName?: string;
  contactPerson: string;
  email: string;
  phone: string;
  workshopInterest?: string;
  message: string;
}): Promise<Enquiry> {
  const client = requireSupabase();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const { data, error } = await client
    .from("enquiries")
    .insert({
      id,
      type: input.type,
      institution_name: (input.institutionName || "").trim(),
      contact_person: input.contactPerson.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      workshop_interest: (input.workshopInterest || "").trim(),
      message: input.message.trim(),
      status: "new",
      created_at: now,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapEnquiry(data as Record<string, unknown>);
}

export async function listEnquiries(): Promise<Enquiry[]> {
  const client = getSupabaseAdminClient();
  if (!client) return [];
  const { data, error } = await client
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapEnquiry(row as Record<string, unknown>));
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<Enquiry | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from("enquiries")
    .update({ status })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapEnquiry(data as Record<string, unknown>) : null;
}

// =============================================================================
// SITE SETTINGS
// =============================================================================
// cache(): the layout and the page share one database read per request.
export const getSiteSettings = cache(async (): Promise<SiteSettingsBundle> => {
  const client = getSupabaseAdminClient();
  if (!client) {
    return DEFAULT_SITE_SETTINGS;
  }

  await ensureSeeded(client);
  const { data, error } = await client.from("site_settings").select("key, value_json").not("key", "like", "rl:%");
  if (error) throw new Error(error.message);

  const map = new Map((data ?? []).map((r) => [String(r.key), r.value_json]));

  return {
    achievements: parseJsonb<AchievementsConfig>(
      map.get("achievements"),
      DEFAULT_SITE_SETTINGS.achievements
    ),
    homepage: parseJsonb<HomepageContentConfig>(
      map.get("homepage"),
      DEFAULT_SITE_SETTINGS.homepage
    ),
    contact: parseJsonb<ContactConfig>(
      map.get("contact"),
      DEFAULT_SITE_SETTINGS.contact
    ),
    store: parseJsonb<StoreConfig>(map.get("store"), DEFAULT_SITE_SETTINGS.store),
  };
});

export async function updateSiteSetting<K extends keyof SiteSettingsBundle>(
  key: K,
  value: SiteSettingsBundle[K]
): Promise<SiteSettingsBundle> {
  const client = requireSupabase();
  const now = new Date().toISOString();
  const { error } = await client.from("site_settings").upsert(
    {
      key,
      value_json: value,
      updated_at: now,
    },
    { onConflict: "key" }
  );
  if (error) throw new Error(error.message);
  return getSiteSettings();
}
