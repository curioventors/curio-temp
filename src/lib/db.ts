import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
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

const globalForDb = globalThis as unknown as {
  __curioDb?: DatabaseSync;
  __curioDbSeeded?: boolean;
};

function getDbPath(): string {
  const configured = process.env.CURIO_DB_PATH?.trim();
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.join(process.cwd(), configured);
  }
  
  // ALWAYS use /tmp on Vercel to avoid "unable to open database file" 
  // and read-only file system errors.
  return path.join("/tmp", "curioventors.db");
}

function getDb(): DatabaseSync {
  if (!globalForDb.__curioDb) {
    const dbPath = getDbPath();
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const db = new DatabaseSync(dbPath);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    initSchema(db);
    globalForDb.__curioDb = db;
  }
  if (!globalForDb.__curioDbSeeded) {
    seedIfEmpty(globalForDb.__curioDb);
    globalForDb.__curioDbSeeded = true;
  }
  return globalForDb.__curioDb;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      price_inr INTEGER NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      is_sample_data INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 0,
      images_json TEXT NOT NULL DEFAULT '[]',
      specs_json TEXT NOT NULL DEFAULT '[]',
      in_the_box_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (category_slug) REFERENCES categories(slug) ON UPDATE CASCADE
    );

    CREATE TABLE IF NOT EXISTS workshops (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      skills_json TEXT NOT NULL DEFAULT '[]',
      duration TEXT NOT NULL,
      age_group TEXT NOT NULL,
      banner_url TEXT,
      is_featured INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      event_category TEXT NOT NULL,
      image_url TEXT,
      is_placeholder INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      order_status TEXT NOT NULL,
      subtotal_inr INTEGER NOT NULL,
      shipping_inr INTEGER NOT NULL,
      total_inr INTEGER NOT NULL,
      razorpay_order_id TEXT,
      razorpay_payment_id TEXT,
      razorpay_signature TEXT,
      items_json TEXT NOT NULL DEFAULT '[]',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      institution_name TEXT NOT NULL DEFAULT '',
      contact_person TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      workshop_interest TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function seedIfEmpty(db: DatabaseSync): void {
  const now = new Date().toISOString();

  const catCount = (db.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number }).c;
  if (catCount === 0) {
    const insertCat = db.prepare(
      "INSERT INTO categories (id, name, slug, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    );
    for (const c of DEFAULT_CATEGORIES) {
      insertCat.run(crypto.randomUUID(), c.name, c.slug, c.description, c.sortOrder, now);
    }
  }

  const prodCount = (db.prepare("SELECT COUNT(*) as c FROM products").get() as { c: number }).c;
  if (prodCount === 0) {
    const insertProd = db.prepare(
      `INSERT INTO products (
        id, slug, name, category_slug, short_description, description,
        price_inr, stock, is_sample_data, featured, images_json, specs_json,
        in_the_box_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const p of DEFAULT_PRODUCTS) {
      insertProd.run(
        crypto.randomUUID(),
        p.slug,
        p.name,
        p.categorySlug,
        p.shortDescription,
        p.description,
        p.priceInr,
        p.stock,
        p.isSampleData ? 1 : 0,
        p.featured ? 1 : 0,
        JSON.stringify(p.images),
        JSON.stringify(p.specs),
        JSON.stringify(p.inTheBox),
        now,
        now
      );
    }
  }

  const workshopCount = (db.prepare("SELECT COUNT(*) as c FROM workshops").get() as { c: number }).c;
  if (workshopCount === 0) {
    const insertWorkshop = db.prepare(
      `INSERT INTO workshops (
        id, slug, title, category, description, skills_json,
        duration, age_group, banner_url, is_featured, sort_order, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const w of DEFAULT_WORKSHOPS) {
      insertWorkshop.run(
        crypto.randomUUID(),
        w.slug,
        w.title,
        w.category,
        w.description,
        JSON.stringify(w.skills),
        w.duration,
        w.ageGroup,
        w.bannerUrl,
        w.isFeatured ? 1 : 0,
        w.sortOrder,
        now
      );
    }
  }

  const galleryCount = (db.prepare("SELECT COUNT(*) as c FROM gallery_items").get() as { c: number }).c;
  if (galleryCount === 0) {
    const insertGallery = db.prepare(
      `INSERT INTO gallery_items (
        id, title, caption, event_category, image_url, is_placeholder, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const g of DEFAULT_GALLERY_ITEMS) {
      insertGallery.run(
        crypto.randomUUID(),
        g.title,
        g.caption,
        g.eventCategory,
        g.imageUrl,
        g.isPlaceholder ? 1 : 0,
        g.sortOrder,
        now
      );
    }
  }

  const upsertSetting = db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO NOTHING`
  );
  upsertSetting.run("achievements", JSON.stringify(DEFAULT_SITE_SETTINGS.achievements), now);
  upsertSetting.run("homepage", JSON.stringify(DEFAULT_SITE_SETTINGS.homepage), now);
  upsertSetting.run("contact", JSON.stringify(DEFAULT_SITE_SETTINGS.contact), now);
  upsertSetting.run("store", JSON.stringify(DEFAULT_SITE_SETTINGS.store), now);
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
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
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    categorySlug: String(row.category_slug),
    categoryName: row.category_name ? String(row.category_name) : undefined,
    shortDescription: String(row.short_description),
    description: String(row.description),
    priceInr: Number(row.price_inr),
    stock: Number(row.stock),
    isSampleData: Boolean(row.is_sample_data),
    featured: Boolean(row.featured),
    images: safeJsonParse<string[]>(String(row.images_json), []),
    specs: safeJsonParse<ProductSpec[]>(String(row.specs_json), []),
    inTheBox: safeJsonParse<string[]>(String(row.in_the_box_json), []),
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
    skills: safeJsonParse<string[]>(String(row.skills_json), []),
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
    items: safeJsonParse<OrderItem[]>(String(row.items_json), []),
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

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `item-${Date.now()}`;
}

// =============================================================================
// CATEGORIES
// =============================================================================
export function listCategories(): Category[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM categories ORDER BY sort_order ASC, name ASC")
    .all() as Record<string, unknown>[];
  return rows.map(mapCategory);
}

export function createCategory(input: {
  name: string;
  slug?: string;
  description?: string;
}): Category {
  const db = getDb();
  const id = crypto.randomUUID();
  const slug = slugify(input.slug || input.name);
  const now = new Date().toISOString();
  const maxOrder = (
    db.prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM categories").get() as { m: number }
  ).m;
  db.prepare(
    "INSERT INTO categories (id, name, slug, description, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, input.name.trim(), slug, (input.description || "").trim(), maxOrder + 1, now);
  return mapCategory(
    db.prepare("SELECT * FROM categories WHERE id = ?").get(id) as Record<string, unknown>
  );
}

export function deleteCategory(id: string): void {
  const db = getDb();
  db.prepare("DELETE FROM categories WHERE id = ?").run(id);
}

// =============================================================================
// PRODUCTS
// =============================================================================
export function listProducts(filters?: {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc";
  featuredOnly?: boolean;
}): Product[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filters?.category && filters.category !== "all") {
    conditions.push("p.category_slug = ?");
    params.push(filters.category);
  }
  if (filters?.search?.trim()) {
    conditions.push(
      "(LOWER(p.name) LIKE ? OR LOWER(p.short_description) LIKE ? OR LOWER(p.description) LIKE ?)"
    );
    const term = `%${filters.search.trim().toLowerCase()}%`;
    params.push(term, term, term);
  }
  if (typeof filters?.minPrice === "number" && !Number.isNaN(filters.minPrice)) {
    conditions.push("p.price_inr >= ?");
    params.push(filters.minPrice);
  }
  if (typeof filters?.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
    conditions.push("p.price_inr <= ?");
    params.push(filters.maxPrice);
  }
  if (filters?.featuredOnly) {
    conditions.push("p.featured = 1");
  }

  let orderBy = "p.created_at DESC";
  if (filters?.sort === "price_asc") orderBy = "p.price_inr ASC";
  if (filters?.sort === "price_desc") orderBy = "p.price_inr DESC";

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const sql = `
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON c.slug = p.category_slug
    ${whereClause}
    ORDER BY ${orderBy}
  `;
  const rows = db.prepare(sql).all(...params) as Record<string, unknown>[];
  return rows.map(mapProduct);
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT p.*, c.name as category_name
       FROM products p
       LEFT JOIN categories c ON c.slug = p.category_slug
       WHERE p.slug = ?`
    )
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapProduct(row) : null;
}

export function getProductById(id: string): Product | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT p.*, c.name as category_name
       FROM products p
       LEFT JOIN categories c ON c.slug = p.category_slug
       WHERE p.id = ?`
    )
    .get(id) as Record<string, unknown> | undefined;
  return row ? mapProduct(row) : null;
}

export function createProduct(input: {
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
}): Product {
  const db = getDb();
  const id = crypto.randomUUID();
  const baseSlug = slugify(input.slug || input.name);
  const existing = db.prepare("SELECT id FROM products WHERE slug = ?").get(baseSlug);
  const slug = existing ? `${baseSlug}-${id.slice(0, 5)}` : baseSlug;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO products (
      id, slug, name, category_slug, short_description, description,
      price_inr, stock, is_sample_data, featured, images_json, specs_json,
      in_the_box_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    slug,
    input.name.trim(),
    input.categorySlug,
    input.shortDescription.trim(),
    input.description.trim(),
    Math.max(0, Math.round(input.priceInr)),
    Math.max(0, Math.round(input.stock)),
    input.isSampleData === false ? 0 : 1,
    input.featured ? 1 : 0,
    JSON.stringify(input.images.length ? input.images : ["/images/product-robotics-kit.jpg"]),
    JSON.stringify(input.specs),
    JSON.stringify(input.inTheBox),
    now,
    now
  );

  return getProductById(id)!;
}

export function updateProduct(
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
): Product | null {
  const existing = getProductById(id);
  if (!existing) return null;
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(
    `UPDATE products SET
      name = ?,
      category_slug = ?,
      short_description = ?,
      description = ?,
      price_inr = ?,
      stock = ?,
      is_sample_data = ?,
      featured = ?,
      images_json = ?,
      specs_json = ?,
      in_the_box_json = ?,
      updated_at = ?
     WHERE id = ?`
  ).run(
    patch.name !== undefined ? patch.name.trim() : existing.name,
    patch.categorySlug !== undefined ? patch.categorySlug : existing.categorySlug,
    patch.shortDescription !== undefined
      ? patch.shortDescription.trim()
      : existing.shortDescription,
    patch.description !== undefined ? patch.description.trim() : existing.description,
    patch.priceInr !== undefined ? Math.max(0, Math.round(patch.priceInr)) : existing.priceInr,
    patch.stock !== undefined ? Math.max(0, Math.round(patch.stock)) : existing.stock,
    patch.isSampleData !== undefined
      ? patch.isSampleData
        ? 1
        : 0
      : existing.isSampleData
      ? 1
      : 0,
    patch.featured !== undefined
      ? patch.featured
        ? 1
        : 0
      : existing.featured
      ? 1
      : 0,
    JSON.stringify(patch.images !== undefined ? patch.images : existing.images),
    JSON.stringify(patch.specs !== undefined ? patch.specs : existing.specs),
    JSON.stringify(patch.inTheBox !== undefined ? patch.inTheBox : existing.inTheBox),
    now,
    id
  );

  return getProductById(id);
}

export function deleteProduct(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return res.changes > 0;
}

// =============================================================================
// WORKSHOPS
// =============================================================================
export function listWorkshops(): Workshop[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM workshops ORDER BY sort_order ASC, title ASC")
    .all() as Record<string, unknown>[];
  return rows.map(mapWorkshop);
}

export function updateWorkshop(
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
): Workshop | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM workshops WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  const existing = mapWorkshop(row);
  const now = new Date().toISOString();

  db.prepare(
    `UPDATE workshops SET
      title = ?,
      category = ?,
      description = ?,
      skills_json = ?,
      duration = ?,
      age_group = ?,
      banner_url = ?,
      is_featured = ?,
      updated_at = ?
     WHERE id = ?`
  ).run(
    patch.title !== undefined ? patch.title.trim() : existing.title,
    patch.category !== undefined ? patch.category.trim() : existing.category,
    patch.description !== undefined ? patch.description.trim() : existing.description,
    JSON.stringify(patch.skills !== undefined ? patch.skills : existing.skills),
    patch.duration !== undefined ? patch.duration.trim() : existing.duration,
    patch.ageGroup !== undefined ? patch.ageGroup.trim() : existing.ageGroup,
    patch.bannerUrl !== undefined ? patch.bannerUrl : existing.bannerUrl,
    patch.isFeatured !== undefined
      ? patch.isFeatured
        ? 1
        : 0
      : existing.isFeatured
      ? 1
      : 0,
    now,
    id
  );

  return mapWorkshop(
    db.prepare("SELECT * FROM workshops WHERE id = ?").get(id) as Record<string, unknown>
  );
}

export function createWorkshop(input: {
  title: string;
  category: string;
  description: string;
  skills: string[];
  duration: string;
  ageGroup: string;
  bannerUrl?: string | null;
  isFeatured?: boolean;
}): Workshop {
  const db = getDb();
  const id = crypto.randomUUID();
  const slug = `${slugify(input.title)}-${id.slice(0, 4)}`;
  const now = new Date().toISOString();
  const maxOrder = (
    db.prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM workshops").get() as { m: number }
  ).m;

  db.prepare(
    `INSERT INTO workshops (
      id, slug, title, category, description, skills_json, duration, age_group, banner_url, is_featured, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    slug,
    input.title.trim(),
    input.category.trim(),
    input.description.trim(),
    JSON.stringify(input.skills),
    input.duration.trim(),
    input.ageGroup.trim(),
    input.bannerUrl ?? null,
    input.isFeatured === false ? 0 : 1,
    maxOrder + 1,
    now
  );

  return mapWorkshop(
    db.prepare("SELECT * FROM workshops WHERE id = ?").get(id) as Record<string, unknown>
  );
}

// =============================================================================
// WORKSHOP GALLERY
// =============================================================================
export function listGalleryItems(category?: string): GalleryItem[] {
  const db = getDb();
  if (category && category !== "all") {
    const rows = db
      .prepare(
        "SELECT * FROM gallery_items WHERE event_category = ? ORDER BY sort_order ASC, created_at DESC"
      )
      .all(category) as Record<string, unknown>[];
    return rows.map(mapGalleryItem);
  }
  const rows = db
    .prepare("SELECT * FROM gallery_items ORDER BY sort_order ASC, created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(mapGalleryItem);
}

export function createGalleryItem(input: {
  title: string;
  caption?: string;
  eventCategory: string;
  imageUrl: string | null;
}): GalleryItem {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const maxOrder = (
    db.prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM gallery_items").get() as { m: number }
  ).m;

  db.prepare(
    `INSERT INTO gallery_items (
      id, title, caption, event_category, image_url, is_placeholder, sort_order, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.title.trim(),
    (input.caption || "").trim(),
    input.eventCategory.trim(),
    input.imageUrl,
    input.imageUrl ? 0 : 1,
    maxOrder + 1,
    now
  );

  return mapGalleryItem(
    db.prepare("SELECT * FROM gallery_items WHERE id = ?").get(id) as Record<string, unknown>
  );
}

export function deleteGalleryItem(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM gallery_items WHERE id = ?").run(id);
  return res.changes > 0;
}

// =============================================================================
// ORDERS
// =============================================================================
export function createOrderRecord(input: {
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
}): { order: Order } | { error: string; status: number } {
  const db = getDb();
  const settings = getSiteSettings();

  if (input.paymentMethod === "cod" && !settings.store.codEnabled) {
    return { error: "Cash on Delivery is currently disabled.", status: 400 };
  }

  if (!input.items.length) {
    return { error: "Your cart is empty.", status: 400 };
  }

  const verifiedItems: OrderItem[] = [];
  let subtotalInr = 0;

  for (const reqItem of input.items) {
    const product = getProductById(reqItem.productId);
    if (!product) {
      return { error: `Product not found: ${reqItem.productId}`, status: 404 };
    }
    const qty = Math.max(1, Math.floor(reqItem.quantity));
    if (product.stock < qty) {
      return {
        error: `Insufficient stock for ${product.name}. Available: ${product.stock}.`,
        status: 409,
      };
    }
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
  const orderNumber = `CV-${datePart}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
  const now = new Date().toISOString();

  const paymentStatus: PaymentStatus =
    input.paymentMethod === "cod" ? "cod_pending" : "pending_gateway";

  db.prepare(
    `INSERT INTO orders (
      id, order_number, customer_name, phone, email, address, city, state, pin_code,
      payment_method, payment_status, order_status, subtotal_inr, shipping_inr, total_inr,
      razorpay_order_id, razorpay_payment_id, razorpay_signature, items_json, notes,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    orderNumber,
    input.customerName.trim(),
    input.phone.trim(),
    input.email.trim(),
    input.address.trim(),
    input.city.trim(),
    input.state.trim(),
    input.pinCode.trim(),
    input.paymentMethod,
    paymentStatus,
    "placed",
    subtotalInr,
    shippingInr,
    totalInr,
    null,
    null,
    null,
    JSON.stringify(verifiedItems),
    (input.notes || "").trim(),
    now,
    now
  );

  // Decrement stock only on COD immediately; for online gateway, decrement on verified payment
  if (input.paymentMethod === "cod") {
    for (const item of verifiedItems) {
      db.prepare("UPDATE products SET stock = MAX(0, stock - ?), updated_at = ? WHERE id = ?").run(
        item.quantity,
        now,
        item.productId
      );
    }
  }

  return { order: getOrderByNumber(orderNumber)! };
}

export function getOrderByNumber(orderNumber: string): Order | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)")
    .get(orderNumber.trim()) as Record<string, unknown> | undefined;
  return row ? mapOrder(row) : null;
}

export function listOrders(filters?: { email?: string; phone?: string }): Order[] {
  const db = getDb();
  if (filters?.email || filters?.phone) {
    const conditions: string[] = [];
    const params: string[] = [];
    if (filters.email?.trim()) {
      conditions.push("LOWER(email) = ?");
      params.push(filters.email.trim().toLowerCase());
    }
    if (filters.phone?.trim()) {
      conditions.push("phone = ?");
      params.push(filters.phone.trim());
    }
    const rows = db
      .prepare(`SELECT * FROM orders WHERE ${conditions.join(" AND ")} ORDER BY created_at DESC`)
      .all(...params) as Record<string, unknown>[];
    return rows.map(mapOrder);
  }
  const rows = db
    .prepare("SELECT * FROM orders ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(mapOrder);
}

export function attachRazorpayOrder(orderNumber: string, razorpayOrderId: string): Order | null {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE orders SET razorpay_order_id = ?, payment_status = 'awaiting_verification', updated_at = ? WHERE order_number = ?`
  ).run(razorpayOrderId, now, orderNumber);
  return getOrderByNumber(orderNumber);
}

export function markOrderPaid(params: {
  orderNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Order | null {
  const existing = getOrderByNumber(params.orderNumber);
  if (!existing) return null;
  const db = getDb();
  const now = new Date().toISOString();

  if (existing.paymentStatus !== "paid") {
    for (const item of existing.items) {
      db.prepare("UPDATE products SET stock = MAX(0, stock - ?), updated_at = ? WHERE id = ?").run(
        item.quantity,
        now,
        item.productId
      );
    }
  }

  db.prepare(
    `UPDATE orders SET
      payment_status = 'paid',
      order_status = CASE WHEN order_status = 'placed' THEN 'confirmed' ELSE order_status END,
      razorpay_order_id = ?,
      razorpay_payment_id = ?,
      razorpay_signature = ?,
      updated_at = ?
     WHERE order_number = ?`
  ).run(
    params.razorpayOrderId,
    params.razorpayPaymentId,
    params.razorpaySignature,
    now,
    params.orderNumber
  );

  return getOrderByNumber(params.orderNumber);
}

export function updateOrderStatus(
  orderNumber: string,
  patch: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
): Order | null {
  const existing = getOrderByNumber(orderNumber);
  if (!existing) return null;
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE orders SET order_status = ?, payment_status = ?, updated_at = ? WHERE order_number = ?`
  ).run(
    patch.orderStatus ?? existing.orderStatus,
    patch.paymentStatus ?? existing.paymentStatus,
    now,
    existing.orderNumber
  );
  return getOrderByNumber(existing.orderNumber);
}

// =============================================================================
// ENQUIRIES
// =============================================================================
export function createEnquiry(input: {
  type: EnquiryType;
  institutionName?: string;
  contactPerson: string;
  email: string;
  phone: string;
  workshopInterest?: string;
  message: string;
}): Enquiry {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO enquiries (
      id, type, institution_name, contact_person, email, phone, workshop_interest, message, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`
  ).run(
    id,
    input.type,
    (input.institutionName || "").trim(),
    input.contactPerson.trim(),
    input.email.trim(),
    input.phone.trim(),
    (input.workshopInterest || "").trim(),
    input.message.trim(),
    now
  );
  return mapEnquiry(
    db.prepare("SELECT * FROM enquiries WHERE id = ?").get(id) as Record<string, unknown>
  );
}

export function listEnquiries(): Enquiry[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM enquiries ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(mapEnquiry);
}

export function updateEnquiryStatus(id: string, status: EnquiryStatus): Enquiry | null {
  const db = getDb();
  const res = db.prepare("UPDATE enquiries SET status = ? WHERE id = ?").run(status, id);
  if (res.changes === 0) return null;
  return mapEnquiry(
    db.prepare("SELECT * FROM enquiries WHERE id = ?").get(id) as Record<string, unknown>
  );
}

// =============================================================================
// SITE SETTINGS
// =============================================================================
export function getSiteSettings(): SiteSettingsBundle {
  const db = getDb();
  const rows = db.prepare("SELECT key, value_json FROM site_settings").all() as {
    key: string;
    value_json: string;
  }[];
  const map = new Map(rows.map((r) => [r.key, r.value_json]));

  return {
    achievements: safeJsonParse<AchievementsConfig>(
      map.get("achievements"),
      DEFAULT_SITE_SETTINGS.achievements
    ),
    homepage: safeJsonParse<HomepageContentConfig>(
      map.get("homepage"),
      DEFAULT_SITE_SETTINGS.homepage
    ),
    contact: safeJsonParse<ContactConfig>(
      map.get("contact"),
      DEFAULT_SITE_SETTINGS.contact
    ),
    store: safeJsonParse<StoreConfig>(
      map.get("store"),
      DEFAULT_SITE_SETTINGS.store
    ),
  };
}

export function updateSiteSetting<K extends keyof SiteSettingsBundle>(
  key: K,
  value: SiteSettingsBundle[K]
): SiteSettingsBundle {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
  ).run(key, JSON.stringify(value), now);
  return getSiteSettings();
}
