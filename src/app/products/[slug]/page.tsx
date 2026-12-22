export const runtime = 'edge';

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug, listProducts } from "@/lib/db";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const all = await listProducts();
  const related = all
    .filter((p) => p.id !== product.id)
    .sort((a, b) =>
      a.categorySlug === product.categorySlug && b.categorySlug !== product.categorySlug
        ? -1
        : 1
    )
    .slice(0, 3);

  return <ProductDetailClient product={product} relatedProducts={related} />;
}
