"use client";

import React, { useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";

interface MarqueeCatalogProps {
  products: Product[];
}

/**
 * A horizontal linear marquee product carousel.
 */
export function MarqueeCatalog({ products }: MarqueeCatalogProps) {
  return (
    <div className="w-full py-16 bg-[#08080A]">
      {/* Scrollable Marquee Container */}
      <div className="relative overflow-x-auto scrollbar-hide cursor-grab active:cursor-grabbing">
        <motion.div
          className="flex gap-6 px-4"
          initial={{ x: 0 }}
          animate={{ x: "-50%" }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          whileHover={{ animationPlayState: "paused" }}
        >
          {/* Tripled products to ensure perfect seamless looping */}
          {[...products, ...products, ...products].map((product, i) => (
            <div key={`${product.id}-${i}`} className="w-[300px] flex-shrink-0">
              <ProductCard product={product} index={i} />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
