export const runtime = 'edge';

import React, { Suspense } from "react";
import type { Metadata } from "next";
import { listCategories, listProducts } from "@/lib/db";
import { ProductsClient } from "@/components/ProductsClient";

export const metadata: Metadata = {
  title: "Hardware Store",
  description:
    "Explore CurioVentors robotics kits, programmable drones, Arduino & ESP32 kits, electronics components, and STEM kits.",
};

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const [products, categories] = await Promise.all([
    listProducts(),
    listCategories(),
  ]);

  return (
    <Suspense fallback={<div className="p-12 text-zinc-400">Loading catalog...</div>}>
      <ProductsClient
        initialProducts={products}
        categories={categories}
        initialCategory={sp.category || "all"}
      />
    </Suspense>
  );
}
