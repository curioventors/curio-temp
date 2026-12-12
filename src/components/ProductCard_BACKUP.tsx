"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, ShoppingCart } from "lucide-react";
import type { Product } from "@/types";
import { formatInr } from "@/lib/format";
import { useCart } from "@/context/CartContext";

export function ProductCard({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = React.useState(false);

  const handleAdd = () => {
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#131318] transition-colors duration-300 hover:border-[#FF6B1A]/45"
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#0B0B0E]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0] || "/images/product-robotics-kit.jpg"}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#131318] via-transparent to-transparent opacity-70" />

        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
          {product.categoryName && (
            <span className="rounded-full border border-white/15 bg-black/70 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-zinc-200 backdrop-blur-md">
              {product.categoryName}
            </span>
          )}
          {product.isSampleData && (
            <span className="rounded-full border border-[#FF6B1A]/40 bg-[#FF6B1A]/15 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#FF6B1A] backdrop-blur-md">
              Sample SKU
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/products/${product.slug}`} className="group/title">
            <h3 className="font-display text-lg font-semibold leading-snug text-white transition group-hover/title:text-[#FF6B1A]">
              {product.name}
            </h3>
          </Link>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
            <div>
              <span className="font-mono-tech text-xl font-bold text-white">
                {formatInr(product.priceInr)}
              </span>
              <span className="ml-2 font-mono-tech text-[11px] text-zinc-500">
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:text-white"
            >
              View Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAdd}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FF6B1A] px-3 py-2.5 text-xs font-semibold text-black transition hover:bg-[#FF7E38] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : product.stock <= 0 ? (
                "Sold Out"
              ) : (
                <>
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Add to Cart
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
