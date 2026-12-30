"use client";

import { AnalyticsPanel } from "@/components/AnalyticsPanel";
import { compressImage } from "@/lib/compress-image";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Camera,
  Check,
  CreditCard,
  FolderPlus,
  GraduationCap,
  Inbox,
  LogOut,
  Package,
  Pencil,
  Plus,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  Category,
  Enquiry,
  EnquiryStatus,
  GalleryItem,
  Order,
  OrderStatus,
  Product,
  SiteSettingsBundle,
  Workshop,
} from "@/types";
import { formatInr } from "@/lib/format";

type TabId =
  | "analytics"
  | "overview"
  | "products"
  | "orders"
  | "workshops"
  | "gallery"
  | "content"
  | "enquiries";

interface AdminDashboardClientProps {
  adminEmail: string;
  initialProducts: Product[];
  initialCategories: Category[];
  initialOrders: Order[];
  initialWorkshops: Workshop[];
  initialGallery: GalleryItem[];
  initialEnquiries: Enquiry[];
  initialSettings: SiteSettingsBundle;
  razorpayStatus: { configured: boolean; missingVars: string[] };
}

function parseSpecsLines(text: string): { label: string; value: string }[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return { label: "Spec", value: line };
      return {
        label: line.slice(0, idx).trim(),
        value: line.slice(idx + 1).trim(),
      };
    });
}

export function AdminDashboardClient({
  adminEmail,
  initialProducts,
  initialCategories,
  initialOrders,
  initialWorkshops,
  initialGallery,
  initialEnquiries,
  initialSettings,
  razorpayStatus,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("analytics");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [workshops, setWorkshops] = useState<Workshop[]>(initialWorkshops);
  const [gallery, setGallery] = useState<GalleryItem[]>(initialGallery);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [settings, setSettings] = useState<SiteSettingsBundle>(initialSettings);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Product form state
  const [newProd, setNewProd] = useState({
    name: "",
    categorySlug: initialCategories[0]?.slug || "robotics-kits",
    priceInr: "1999",
    stock: "10",
    shortDescription: "",
    description: "",
    imageUrl: "/images/product-robotics-kit.jpg",
    specsText: "Microcontroller: ESP32 / Arduino Compatible\nPower: USB-C / Li-Ion",
    inTheBoxText: "Main Hardware Kit\nAssembly Fasteners\nQuick-Start Guide",
    featured: true,
    isSampleData: false,
  });
  const [editingProd, setEditingProd] = useState<{
    id: string;
    name: string;
    categorySlug: string;
    priceInr: string;
    stock: string;
    shortDescription: string;
    description: string;
    imagesText: string;
    specsText: string;
    inTheBoxText: string;
    featured: boolean;
    isSampleData: boolean;
  } | null>(null);
  const [newCatName, setNewCatName] = useState("");
  const [uploading, setUploading] = useState(false);

  // Gallery upload form state
  const [newGallery, setNewGallery] = useState({
    title: "",
    caption: "",
    eventCategory: "Robotics Workshop",
    imageUrl: "",
  });

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const uploadFile = async (
    file: File,
    bucket: "product-images" | "workshop-gallery"
  ): Promise<string | null> => {
    setUploading(true);
    try {
      const fd = new FormData();
      const small = await compressImage(file);
      fd.append("file", small);
      fd.append("bucket", bucket);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Upload failed");
        return null;
      }
      notify(`Image uploaded (${data.storage})`);
      return data.url as string;
    } catch {
      notify("Upload error");
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newProd.name,
        categorySlug: newProd.categorySlug,
        priceInr: Number(newProd.priceInr),
        stock: Number(newProd.stock),
        shortDescription: newProd.shortDescription,
        description: newProd.description || newProd.shortDescription,
        images: [newProd.imageUrl],
        inTheBox: newProd.inTheBoxText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        specs: parseSpecsLines(newProd.specsText),
        featured: newProd.featured,
        isSampleData: newProd.isSampleData,
      }),
    });
    const data = await res.json();
    if (res.ok && data.product) {
      setProducts((prev) => [data.product, ...prev]);
      setNewProd((p) => ({ ...p, name: "", shortDescription: "", description: "" }));
      notify("Product added to catalog");
    } else {
      notify(data.error || "Failed to add product");
    }
  };

  const openEditProduct = (p: Product) => {
    setEditingProd({
      id: p.id,
      name: p.name,
      categorySlug: p.categorySlug,
      priceInr: String(p.priceInr),
      stock: String(p.stock),
      shortDescription: p.shortDescription,
      description: p.description,
      imagesText: p.images.join("\n"),
      specsText: p.specs.map((s) => `${s.label}: ${s.value}`).join("\n"),
      inTheBoxText: p.inTheBox.join("\n"),
      featured: p.featured,
      isSampleData: p.isSampleData,
    });
  };

  const handleSaveEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd) return;
    const res = await fetch(`/api/products/${editingProd.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editingProd.name,
        categorySlug: editingProd.categorySlug,
        priceInr: Number(editingProd.priceInr),
        stock: Number(editingProd.stock),
        shortDescription: editingProd.shortDescription,
        description: editingProd.description,
        images: editingProd.imagesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        specs: parseSpecsLines(editingProd.specsText),
        inTheBox: editingProd.inTheBoxText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        featured: editingProd.featured,
        isSampleData: editingProd.isSampleData,
      }),
    });
    const data = await res.json();
    if (res.ok && data.product) {
      setProducts((prev) =>
        prev.map((item) => (item.id === editingProd.id ? data.product : item))
      );
      setEditingProd(null);
      notify("Product details saved");
    } else {
      notify(data.error || "Failed to update product");
    }
  };

  const handleQuickUpdateProduct = async (
    id: string,
    patch: Partial<Pick<Product, "priceInr" | "stock" | "featured">>
  ) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok && data.product) {
      setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
      notify("Product updated");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify("Product deleted");
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName }),
    });
    const data = await res.json();
    if (res.ok && data.category) {
      setCategories((prev) => [...prev, data.category]);
      setNewCatName("");
      notify("Category created");
    }
  };

  const handleOrderStatusChange = async (orderNumber: string, orderStatus: OrderStatus) => {
    const res = await fetch(`/api/orders/${orderNumber}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    const data = await res.json();
    if (res.ok && data.order) {
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === orderNumber ? data.order : o))
      );
      notify(`Order ${orderNumber} updated to ${orderStatus}`);
    }
  };

  const handleSaveWorkshop = async (w: Workshop) => {
    const res = await fetch("/api/workshops", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(w),
    });
    const data = await res.json();
    if (res.ok && data.workshop) {
      setWorkshops((prev) => prev.map((item) => (item.id === w.id ? data.workshop : item)));
      notify(`Saved workshop: ${data.workshop.title}`);
    }
  };

  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryStatus, setGalleryStatus] = useState("");

  const addGalleryFiles = (list: FileList | null) => {
    const images = Array.from(list || []).filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type));
    setGalleryFiles((prev) => [...prev, ...images]);
  };

  // One gallery entry per photo; entries with the same title and category show as one album.
  const handleCreateGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryFiles.length) {
      notify("Choose at least one photo");
      return;
    }
    const failed: File[] = [];
    for (let i = 0; i < galleryFiles.length; i++) {
      setGalleryStatus(`Uploading ${i + 1} of ${galleryFiles.length}...`);
      const url = await uploadFile(galleryFiles[i], "workshop-gallery");
      const res = url
        ? await fetch("/api/gallery", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: newGallery.title.trim(),
              caption: newGallery.caption,
              eventCategory: newGallery.eventCategory.trim(),
              imageUrl: url,
            }),
          }).catch(() => null)
        : null;
      if (!res?.ok) {
        failed.push(galleryFiles[i]);
        continue;
      }
      const data = await res.json();
      setGallery((prev) => [data.item, ...prev]);
    }
    setGalleryStatus("");
    setGalleryFiles(failed);
    if (failed.length) {
      notify(`${failed.length} photo(s) failed. Press the button to retry.`);
    } else {
      setNewGallery((g) => ({ ...g, title: "", caption: "", imageUrl: "" }));
      notify("Photos added to gallery");
    }
  };

  const handleDeleteGallery = async (id: string) => {
    const res = await fetch(`/api/gallery?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setGallery((prev) => prev.filter((g) => g.id !== id));
      notify("Gallery item removed");
    }
  };

  const handleSaveSettingsKey = async <K extends keyof SiteSettingsBundle>(
    key: K,
    value: SiteSettingsBundle[K]
  ) => {
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    const data = await res.json();
    if (res.ok && data.settings) {
      setSettings(data.settings);
      notify(`Saved ${key} settings`);
    }
  };

  const handleEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    const res = await fetch("/api/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (res.ok && data.enquiry) {
      setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
      notify("Enquiry status updated");
    }
  };

  const tabs: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "products", label: `Products (${products.length})`, icon: Package },
    { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: "workshops", label: `Workshops (${workshops.length})`, icon: GraduationCap },
    { id: "gallery", label: `Gallery (${gallery.length})`, icon: Camera },
    { id: "content", label: "Site & Counters", icon: Settings },
    { id: "enquiries", label: `Enquiries (${enquiries.length})`, icon: Inbox },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full border border-[#FF6B1A]/50 bg-[#141419] px-5 py-3 text-xs font-medium text-white shadow-xl">
          <Check className="h-4 w-4 text-[#FF6B1A]" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#FF6B1A]">
            Protected Admin Console
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            CurioVentors Control Center
          </h1>
          <p className="text-xs text-zinc-400">Signed in as {adminEmail}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-200 hover:border-red-400/50 hover:text-red-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${
                active
                  ? "bg-[#FF6B1A] text-black font-semibold"
                  : "border border-white/10 bg-[#131318] text-zinc-300 hover:border-white/25 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {activeTab === "analytics" && <AnalyticsPanel />}

      {activeTab === "overview" && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl border border-white/10 bg-[#131318] p-6">
            <p className="font-mono-tech text-xs uppercase text-zinc-400">Catalog SKUs</p>
            <p className="mt-2 font-display text-4xl font-bold text-white">
              {products.length}
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-[#131318] p-6">
            <p className="font-mono-tech text-xs uppercase text-zinc-400">Total Orders</p>
            <p className="mt-2 font-display text-4xl font-bold text-[#FF6B1A]">
              {orders.length}
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-[#131318] p-6">
            <p className="font-mono-tech text-xs uppercase text-zinc-400">New Enquiries</p>
            <p className="mt-2 font-display text-4xl font-bold text-white">
              {enquiries.filter((e) => e.status === "new").length}
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-[#131318] p-6">
            <p className="font-mono-tech text-xs uppercase text-zinc-400">
              Students Taught Counter
            </p>
            <p className="mt-2 font-display text-4xl font-bold text-white">
              {settings.achievements.studentsTaught}+
            </p>
          </div>
        </div>
      )}

      {/* PRODUCTS & CATEGORIES */}
      {activeTab === "products" && (
        <div className="mt-8 space-y-8">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Add Product */}
            <form
              onSubmit={handleCreateProduct}
              className="lg:col-span-8 rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-4"
            >
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                <Plus className="h-4 w-4 text-[#FF6B1A]" />
                Add New Product
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  placeholder="Product Name"
                  className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
                />
                <select
                  value={newProd.categorySlug}
                  onChange={(e) =>
                    setNewProd({ ...newProd, categorySlug: e.target.value })
                  }
                  className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="number"
                  required
                  min={0}
                  value={newProd.priceInr}
                  onChange={(e) => setNewProd({ ...newProd, priceInr: e.target.value })}
                  placeholder="Price (INR)"
                  className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm font-mono-tech text-white"
                />
                <input
                  type="number"
                  required
                  min={0}
                  value={newProd.stock}
                  onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                  placeholder="Stock"
                  className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm font-mono-tech text-white"
                />
                <label className="inline-flex items-center gap-2 text-xs text-zinc-300 px-2">
                  <input
                    type="checkbox"
                    checked={newProd.featured}
                    onChange={(e) =>
                      setNewProd({ ...newProd, featured: e.target.checked })
                    }
                    className="accent-[#FF6B1A]"
                  />
                  Featured on Home
                </label>
              </div>

              <input
                type="text"
                required
                value={newProd.shortDescription}
                onChange={(e) =>
                  setNewProd({ ...newProd, shortDescription: e.target.value })
                }
                placeholder="Short one-line description"
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
              />

              <textarea
                rows={3}
                value={newProd.description}
                onChange={(e) =>
                  setNewProd({ ...newProd, description: e.target.value })
                }
                placeholder="Full technical description"
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-mono-tech uppercase text-zinc-400 mb-1">
                    Specs (Label: Value per line)
                  </label>
                  <textarea
                    rows={3}
                    value={newProd.specsText}
                    onChange={(e) =>
                      setNewProd({ ...newProd, specsText: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs font-mono-tech text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-tech uppercase text-zinc-400 mb-1">
                    What&apos;s in the Box (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={newProd.inTheBoxText}
                    onChange={(e) =>
                      setNewProd({ ...newProd, inTheBoxText: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs font-mono-tech text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={newProd.imageUrl}
                  onChange={(e) => setNewProd({ ...newProd, imageUrl: e.target.value })}
                  placeholder="Product image URL"
                  className="flex-1 min-w-[200px] rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-xs font-mono-tech text-white"
                />
                <label className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-white hover:border-[#FF6B1A]">
                  <Upload className="h-3.5 w-3.5 text-[#FF6B1A]" />
                  {uploading ? "Uploading..." : "Upload Photo"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadFile(file, "product-images");
                      if (url) setNewProd((p) => ({ ...p, imageUrl: url }));
                    }}
                  />
                </label>
              </div>

              <button
                type="submit"
                className="rounded-full bg-[#FF6B1A] px-6 py-2.5 text-xs font-semibold text-black hover:bg-[#FF7E38]"
              >
                Create Product
              </button>
            </form>

            {/* Categories Manager */}
            <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-4">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                <FolderPlus className="h-4 w-4 text-[#FF6B1A]" />
                Categories
              </h2>
              <form onSubmit={handleAddCategory} className="flex gap-2">
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name"
                  className="flex-1 rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#FF6B1A] px-3 py-2 text-xs font-semibold text-black"
                >
                  Add
                </button>
              </form>
              <ul className="space-y-2 text-xs">
                {categories.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-zinc-200"
                  >
                    <span>{c.name}</span>
                    <span className="font-mono-tech text-[10px] text-zinc-500">
                      {c.slug}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Existing Products List */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-white">
              Catalog Inventory ({products.length})
            </h3>
            {products.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#131318] p-4"
              >
                <div className="flex items-center gap-3 min-w-[240px] flex-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.images[0] || "/images/product-robotics-kit.jpg"}
                    alt={p.name}
                    className="h-14 w-16 rounded-xl object-contain shrink-0"
                  />
                  <div>
                    <p className="font-medium text-white text-sm">{p.name}</p>
                    <p className="font-mono-tech text-xs text-zinc-400">
                      {p.categoryName} &middot; {formatInr(p.priceInr)} &middot; Stock: {p.stock}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    defaultValue={p.priceInr}
                    aria-label={`Price for ${p.name}`}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val) && val !== p.priceInr) {
                        handleQuickUpdateProduct(p.id, { priceInr: val });
                      }
                    }}
                    className="w-24 rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 font-mono-tech text-xs text-white"
                  />
                  <input
                    type="number"
                    defaultValue={p.stock}
                    aria-label={`Stock for ${p.name}`}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val) && val !== p.stock) {
                        handleQuickUpdateProduct(p.id, { stock: val });
                      }
                    }}
                    className="w-20 rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 font-mono-tech text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickUpdateProduct(p.id, { featured: !p.featured })
                    }
                    className={`rounded-full px-3 py-1.5 text-xs ${
                      p.featured
                        ? "bg-[#FF6B1A]/20 text-[#FF6B1A] border border-[#FF6B1A]/40"
                        : "border border-white/10 text-zinc-400"
                    }`}
                  >
                    {p.featured ? "Featured" : "Standard"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditProduct(p)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p.id)}
                    aria-label={`Delete ${p.name}`}
                    className="rounded-full border border-white/10 p-2 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ORDERS */}
      {activeTab === "orders" && (
        <div className="mt-8 space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-[#131318] p-12 text-center text-sm text-zinc-400">
              No customer orders have been placed yet.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <p className="font-mono-tech text-sm font-bold text-[#FF6B1A]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-zinc-300">
                      {order.customerName} &middot; {order.phone} &middot; {order.email}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {order.address}, {order.city}, {order.state} - {order.pinCode}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-tech text-base font-bold text-white">
                      {formatInr(order.totalInr)}
                    </span>
                    <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono-tech text-xs text-zinc-300">
                      {order.paymentMethod} / {order.paymentStatus}
                    </span>
                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        handleOrderStatusChange(
                          order.orderNumber,
                          e.target.value as OrderStatus
                        )
                      }
                      aria-label={`Order status for ${order.orderNumber}`}
                      className="rounded-full border border-[#FF6B1A]/40 bg-black/60 px-3 py-1.5 font-mono-tech text-xs text-white"
                    >
                      {["placed", "confirmed", "packed", "shipped", "delivered", "cancelled"].map(
                        (st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-zinc-300">
                  {order.items.map((i) => (
                    <span
                      key={i.productId}
                      className="rounded-lg border border-white/10 bg-black/30 px-3 py-1"
                    >
                      {i.name} &times; {i.quantity}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* WORKSHOPS */}
      {activeTab === "workshops" && (
        <div className="mt-8 space-y-5">
          {workshops.map((w) => (
            <div
              key={w.id}
              className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={w.title}
                  onChange={(e) =>
                    setWorkshops((prev) =>
                      prev.map((item) =>
                        item.id === w.id ? { ...item, title: e.target.value } : item
                      )
                    )
                  }
                  className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm font-semibold text-white"
                />
                <input
                  type="text"
                  value={w.duration}
                  onChange={(e) =>
                    setWorkshops((prev) =>
                      prev.map((item) =>
                        item.id === w.id ? { ...item, duration: e.target.value } : item
                      )
                    )
                  }
                  className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
                />
              </div>
              <textarea
                rows={2}
                value={w.description}
                onChange={(e) =>
                  setWorkshops((prev) =>
                    prev.map((item) =>
                      item.id === w.id ? { ...item, description: e.target.value } : item
                    )
                  )
                }
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-zinc-200"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-white hover:border-[#FF6B1A]">
                  <Upload className="h-3.5 w-3.5 text-[#FF6B1A]" />
                  {w.bannerUrl ? "Replace Banner Photo" : "Upload Real Banner Photo"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadFile(file, "workshop-gallery");
                      if (url) {
                        const updated = { ...w, bannerUrl: url };
                        await handleSaveWorkshop(updated);
                      }
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => handleSaveWorkshop(w)}
                  className="rounded-full bg-[#FF6B1A] px-5 py-2 text-xs font-semibold text-black hover:bg-[#FF7E38]"
                >
                  Save Workshop
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* GALLERY */}
      {activeTab === "gallery" && (
        <div className="mt-8 space-y-6">
          <form
            onSubmit={handleCreateGalleryItem}
            className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-white">
              Upload Workshop Photos
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                value={newGallery.title}
                onChange={(e) =>
                  setNewGallery({ ...newGallery, title: e.target.value })
                }
                placeholder="Album Title"
                className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                required
                value={newGallery.eventCategory}
                onChange={(e) =>
                  setNewGallery({ ...newGallery, eventCategory: e.target.value })
                }
                placeholder="Event Category (e.g. Robotics Workshop)"
                className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                value={newGallery.caption}
                onChange={(e) =>
                  setNewGallery({ ...newGallery, caption: e.target.value })
                }
                placeholder="Optional caption"
                className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
              />
            </div>

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                addGalleryFiles(e.dataTransfer.files);
              }}
              className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-white/20 bg-black/30 p-6 text-center text-xs text-zinc-300 hover:border-[#FF6B1A]"
            >
              <Upload className="h-5 w-5 text-[#FF6B1A]" />
              Drag photos here, or click to choose several at once
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  addGalleryFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>

            {galleryFiles.length > 0 && (
              <ul className="flex flex-wrap gap-2 text-xs text-zinc-300">
                {galleryFiles.map((file, i) => (
                  <li key={`${file.name}-${i}`} className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5">
                    {file.name}
                    <button
                      type="button"
                      disabled={Boolean(galleryStatus)}
                      aria-label={`Remove ${file.name}`}
                      onClick={() => setGalleryFiles((prev) => prev.filter((_, n) => n !== i))}
                      className="text-red-400"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="submit"
              disabled={Boolean(galleryStatus)}
              className="rounded-full bg-[#FF6B1A] px-6 py-2.5 text-xs font-semibold text-black disabled:opacity-50"
            >
              {galleryStatus || `Add ${galleryFiles.length || ""} to Gallery`}
            </button>
          </form>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#131318] p-4"
              >
                <div>
                  <span className="font-mono-tech text-[10px] uppercase text-[#FF6B1A]">
                    {item.eventCategory}
                  </span>
                  <p className="mt-1 font-medium text-white text-sm">{item.title}</p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {item.imageUrl ? "" : "Placeholder (no image uploaded)"}
                  </p>
                  {item.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt="" loading="lazy" className="h-28 w-full rounded-xl bg-black/40 object-contain" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteGallery(item.id)}
                  className="mt-4 inline-flex items-center gap-1.5 self-start text-xs text-red-400 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SITE CONTENT, ACHIEVEMENTS & CONTACT */}
      {activeTab === "content" && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Achievements */}
          <div className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Achievement Counters
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Students Taught
                </label>
                <input
                  type="number"
                  value={settings.achievements.studentsTaught}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      achievements: {
                        ...settings.achievements,
                        studentsTaught: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 font-mono-tech text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Workshops Conducted
                </label>
                <input
                  type="number"
                  value={settings.achievements.workshopsConducted}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      achievements: {
                        ...settings.achievements,
                        workshopsConducted: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 font-mono-tech text-sm text-white"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                handleSaveSettingsKey("achievements", settings.achievements)
              }
              className="rounded-full bg-[#FF6B1A] px-5 py-2.5 text-xs font-semibold text-black"
            >
              Save Achievement Counters
            </button>
          </div>

          {/* Contact Config */}
          <div className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Contact Configuration
            </h2>
            <div className="grid gap-3">
              <input
                type="text"
                value={settings.contact.emailPlaceholder}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      emailPlaceholder: e.target.value,
                      isPlaceholder: false,
                    },
                  })
                }
                placeholder="Official Contact Email"
                className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                value={settings.contact.phonePlaceholder}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      phonePlaceholder: e.target.value,
                      isPlaceholder: false,
                    },
                  })
                }
                placeholder="Official Phone Number"
                className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                value={settings.contact.whatsappUrl}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, whatsappUrl: e.target.value },
                  })
                }
                placeholder="WhatsApp URL (https://wa.me/...)"
                className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                value={settings.contact.instagramHandle}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, instagramHandle: e.target.value },
                  })
                }
                placeholder="Instagram Handle"
                className="rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="button"
              onClick={() => handleSaveSettingsKey("contact", settings.contact)}
              className="rounded-full bg-[#FF6B1A] px-5 py-2.5 text-xs font-semibold text-black"
            >
              Save Contact Details
            </button>
          </div>

          {/* Homepage Copy */}
          <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Homepage Copy
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Hero Headline</label>
                <input
                  type="text"
                  value={settings.homepage.heroHeadline}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      homepage: { ...settings.homepage, heroHeadline: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Intro Heading</label>
                <input
                  type="text"
                  value={settings.homepage.introHeading}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      homepage: { ...settings.homepage, introHeading: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Hero Subheadline</label>
              <textarea
                rows={2}
                value={settings.homepage.heroSubheadline}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    homepage: { ...settings.homepage, heroSubheadline: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="button"
              onClick={() => handleSaveSettingsKey("homepage", settings.homepage)}
              className="rounded-full bg-[#FF6B1A] px-5 py-2.5 text-xs font-semibold text-black"
            >
              Save Homepage Content
            </button>
          </div>

          {/* Store Checkout & UPI / Razorpay Payments */}
          <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-[#FF6B1A]" />
                <h2 className="font-display text-lg font-semibold text-white">
                  Store Checkout, Shipping &amp; UPI / Razorpay Readiness
                </h2>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-mono-tech text-xs ${
                  razorpayStatus.configured
                    ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border border-amber-500/40 bg-amber-500/10 text-amber-200"
                }`}
              >
                {razorpayStatus.configured
                  ? "Razorpay Credentials Active"
                  : `Gateway Credentials Pending (${razorpayStatus.missingVars.join(", ")})`}
              </span>
            </div>

            <p className="text-xs text-zinc-400">
              When you are ready to activate live UPI / Card / Netbanking checkout, add{" "}
              <code>RAZORPAY_KEY_ID</code>, <code>RAZORPAY_KEY_SECRET</code>, and{" "}
              <code>NEXT_PUBLIC_RAZORPAY_KEY_ID</code> to <code>.env.local</code> and restart the server.
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Flat Shipping Rate (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={settings.store.flatShippingInr}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      store: {
                        ...settings.store,
                        flatShippingInr: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 font-mono-tech text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Free Shipping Threshold (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={settings.store.freeShippingThresholdInr}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      store: {
                        ...settings.store,
                        freeShippingThresholdInr: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 font-mono-tech text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Merchant UPI ID (Optional Reference)
                </label>
                <input
                  type="text"
                  value={settings.store.upiIdPlaceholder || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      store: {
                        ...settings.store,
                        upiIdPlaceholder: e.target.value,
                      },
                    })
                  }
                  placeholder="your-business@upi"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 font-mono-tech text-sm text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => handleSaveSettingsKey("store", settings.store)}
                className="rounded-full bg-[#FF6B1A] px-5 py-2.5 text-xs font-semibold text-black"
              >
                Save Payment &amp; Shipping Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL EDIT PRODUCT MODAL */}
      {editingProd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#131318] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-xl font-bold text-white">
                Edit Product Details
              </h2>
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                aria-label="Close edit product modal"
                className="rounded-full border border-white/10 p-2 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditProduct} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    value={editingProd.name}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, name: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Category</label>
                  <select
                    value={editingProd.categorySlug}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, categorySlug: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Price (INR)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProd.priceInr}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, priceInr: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 font-mono-tech text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Stock</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProd.stock}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, stock: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 font-mono-tech text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  required
                  value={editingProd.shortDescription}
                  onChange={(e) =>
                    setEditingProd({
                      ...editingProd,
                      shortDescription: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  value={editingProd.description}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs text-zinc-400">
                    Image URLs (1 per line)
                  </label>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs text-[#FF6B1A] hover:underline">
                    <Upload className="h-3.5 w-3.5" />
                    Upload &amp; Add Image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadFile(file, "product-images");
                        if (url) {
                          setEditingProd((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  imagesText: prev.imagesText
                                    ? `${prev.imagesText}\n${url}`
                                    : url,
                                }
                              : prev
                          );
                        }
                      }}
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={editingProd.imagesText}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, imagesText: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 font-mono-tech text-xs text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Technical Specs (Label: Value per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editingProd.specsText}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, specsText: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 font-mono-tech text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    What&apos;s Included in the Box (1 per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editingProd.inTheBoxText}
                    onChange={(e) =>
                      setEditingProd({
                        ...editingProd,
                        inTheBoxText: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 font-mono-tech text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1 text-xs text-zinc-200">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingProd.featured}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, featured: e.target.checked })
                    }
                    className="accent-[#FF6B1A]"
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingProd.isSampleData}
                    onChange={(e) =>
                      setEditingProd({
                        ...editingProd,
                        isSampleData: e.target.checked,
                      })
                    }
                    className="accent-[#FF6B1A]"
                  />
                  Show &ldquo;Sample SKU&rdquo; Badge (uncheck once real details are added)
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingProd(null)}
                  className="rounded-full border border-white/15 px-5 py-2 text-xs text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#FF6B1A] px-6 py-2 text-xs font-semibold text-black hover:bg-[#FF7E38]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ENQUIRIES */}
      {activeTab === "enquiries" && (
        <div className="mt-8 space-y-4">
          {enquiries.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-[#131318] p-12 text-center text-sm text-zinc-400">
              No enquiries submitted yet.
            </div>
          ) : (
            enquiries.map((enq) => (
              <div
                key={enq.id}
                className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="rounded-full border border-[#FF6B1A]/35 bg-[#FF6B1A]/10 px-2.5 py-0.5 font-mono-tech text-[10px] uppercase text-[#FF6B1A]">
                      {enq.type}
                    </span>
                    <h3 className="mt-1 font-display text-base font-semibold text-white">
                      {enq.institutionName ? `${enq.institutionName} — ` : ""}
                      {enq.contactPerson}
                    </h3>
                    <p className="font-mono-tech text-xs text-zinc-400">
                      {enq.email} &middot; {enq.phone}
                      {enq.workshopInterest ? ` · Interest: ${enq.workshopInterest}` : ""}
                    </p>
                  </div>

                  <select
                    value={enq.status}
                    onChange={(e) =>
                      handleEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                    }
                    className="rounded-full border border-white/15 bg-black/50 px-3 py-1.5 font-mono-tech text-xs text-white"
                  >
                    <option value="new">new</option>
                    <option value="contacted">contacted</option>
                    <option value="archived">archived</option>
                  </select>
                </div>
                <p className="text-sm text-zinc-300">{enq.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </main>
  );
}
