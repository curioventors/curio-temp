"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Cpu,
} from "lucide-react";
import type { Product } from "@/types";
import { formatInr } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { ProductCard } from "@/components/ProductCard";
import { PageShell } from "@/components/motion/MotionPrimitives";

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const { addItem } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Counts one view per product per browser tab, for the shop's analytics.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(`viewed:${product.id}`)) return;
      sessionStorage.setItem(`viewed:${product.id}`, "1");
      let visitor = localStorage.getItem("cv-visitor");
      if (!visitor) {
        visitor = Math.random().toString(36).slice(2, 14);
        localStorage.setItem("cv-visitor", visitor);
      }
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, visitor }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Storage blocked: skip tracking.
    }
  }, [product.id]);

  const images = product.images.length
    ? product.images
    : ["/images/product-robotics-kit.jpg"];

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <PageShell className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-zinc-400 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-[#FF6B1A]" />
        Back to Store
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#121216]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[activeImage]}
              alt={product.name}
              className="aspect-[4/3] w-full object-contain"
            />
            {product.isSampleData && (
              <span className="absolute left-4 top-4 rounded-full border border-[#FF6B1A]/40 bg-black/75 px-3 py-1 font-mono-tech text-[11px] text-[#FF6B1A] backdrop-blur-md">
                Sample Catalog SKU &middot; Editable in Admin
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`overflow-hidden rounded-2xl border transition ${
                    activeImage === idx
                      ? "border-[#FF6B1A] ring-2 ring-[#FF6B1A]/30"
                      : "border-white/10 opacity-70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="h-20 w-24 object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            {product.categoryName && (
              <span className="inline-block rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono-tech text-[11px] uppercase tracking-widest text-[#FF6B1A]">
                {product.categoryName}
              </span>
            )}
            <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
              {product.name}
            </h1>
            <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
              {product.description}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-5">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="font-mono-tech text-xs uppercase text-zinc-500">Price (INR)</p>
                <p className="mt-1 font-mono-tech text-3xl font-bold text-white">
                  {formatInr(product.priceInr)}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-mono-tech text-xs ${
                  product.stock > 0
                    ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border border-red-500/30 bg-red-500/10 text-red-300"
                }`}
              >
                {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="inline-flex items-center rounded-full border border-white/15 bg-black/50 px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-zinc-300 hover:text-white"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-mono-tech text-sm font-semibold text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="p-2 text-zinc-300 hover:text-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-[#FF7E38] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-zinc-400 pt-1">
              <ShieldCheck className="h-4 w-4 text-[#FF6B1A] shrink-0" />
              <span>Supports UPI / Razorpay</span>
            </div>
          </div>

          {/* What's in the box */}
          {product.inTheBox.length > 0 && (
            <div className="rounded-3xl border border-white/10 bg-[#131318] p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                <Package className="h-4 w-4 text-[#FF6B1A]" />
                What&apos;s Included in the Box
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
                {product.inTheBox.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#FF6B1A] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Technical Specifications */}
          {product.specs.length > 0 && (
            <div className="rounded-3xl border border-white/10 bg-[#131318] p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                <Cpu className="h-4 w-4 text-[#FF6B1A]" />
                Technical Specifications
              </h2>
              <dl className="mt-4 divide-y divide-white/10 text-sm">
                {product.specs.map((spec, idx) => (
                  <div key={idx} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-zinc-400">{spec.label}</dt>
                    <dd className="text-right font-mono-tech text-xs text-white sm:text-sm">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-white/10 pt-14">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Related Hardware Kits
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((item, index) => (
              <ProductCard key={item.id} product={item} index={index} />
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}
