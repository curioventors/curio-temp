"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X, Info } from "lucide-react";
import type { Category, Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { PageShell, Reveal } from "@/components/motion/MotionPrimitives";

interface ProductsClientProps {
  initialProducts: Product[];
  categories: Category[];
  initialCategory?: string;
}

export function ProductsClient({
  initialProducts,
  categories,
  initialCategory = "all",
}: ProductsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || initialCategory
  );
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [sort, setSort] = useState<"newest" | "price_asc" | "price_desc">("newest");

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) {
        return false;
      }
      if (p.priceInr > maxPrice) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.shortDescription} ${p.description} ${p.categoryName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "price_asc") {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sort === "price_desc") {
      return [...list].sort((a, b) => b.priceInr - a.priceInr);
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [initialProducts, search, selectedCategory, maxPrice, sort]);

  const selectCategory = (slug: string) => {
    setSelectedCategory(slug);
    const params = new URLSearchParams(searchParams.toString());
    if (slug === "all") params.delete("category");
    else params.set("category", slug);
    router.replace(`/products${params.toString() ? `?${params.toString()}` : ""}`, {
      scroll: false,
    });
  };

  return (
    <PageShell className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Reveal className="space-y-4">
        <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
          CurioVentors Hardware Store
        </p>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">
              Robotics, Drones &amp; STEM Kits.
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
              All pricing is in Indian Rupees (₹). Filter by category, budget, or keywords to find the right build kit.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#FF6B1A]/35 bg-[#FF6B1A]/10 px-4 py-2.5 text-xs text-zinc-200">
            <Info className="h-4 w-4 text-[#FF6B1A] shrink-0" />
            <span>
              Sample catalog SKUs &amp; placeholder pricing — editable in Admin Dashboard.
            </span>
          </div>
        </div>
      </Reveal>

      {/* Filter Toolbar */}
      <div className="mt-10 space-y-5 rounded-3xl border border-white/10 bg-[#111115] p-5">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search robotics kits, ESP32, drones, sensors..."
              aria-label="Search products"
              className="w-full rounded-full border border-white/10 bg-black/50 py-2.5 pl-11 pr-9 text-sm text-white placeholder:text-zinc-500 focus:border-[#FF6B1A] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 md:col-span-4">
            <SlidersHorizontal className="h-4 w-4 text-[#FF6B1A] shrink-0" />
            <div className="flex-1">
              <div className="flex justify-between text-xs text-zinc-400 mb-1">
                <span>Max Price</span>
                <span className="font-mono-tech text-white">₹{maxPrice.toLocaleString("en-IN")}</span>
              </div>
              <input
                type="range"
                min={500}
                max={10000}
                step={250}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Filter by maximum price"
                className="w-full accent-[#FF6B1A]"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <select
              value={sort}
              onChange={(e) =>
                setSort(e.target.value as "newest" | "price_asc" | "price_desc")
              }
              aria-label="Sort products"
              className="w-full rounded-full border border-white/10 bg-black/50 px-4 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => selectCategory("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              selectedCategory === "all"
                ? "bg-[#FF6B1A] text-black font-semibold"
                : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => selectCategory(cat.slug)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                selectedCategory === cat.slug
                  ? "bg-[#FF6B1A] text-black font-semibold"
                  : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="mt-6 flex items-center justify-between text-xs text-zinc-400">
        <span className="font-mono-tech">
          Showing {filteredProducts.length} of {initialProducts.length} kits
        </span>
        {(selectedCategory !== "all" || search || maxPrice < 10000) && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setMaxPrice(10000);
              selectCategory("all");
            }}
            className="text-[#FF6B1A] hover:underline"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-white/10 bg-[#121216] p-12 text-center">
          <p className="font-display text-xl font-semibold text-white">
            No matching hardware kits found
          </p>
          <p className="mt-2 text-sm text-zinc-400">
            Try clearing your search query or adjusting the price range.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </PageShell>
  );
}
