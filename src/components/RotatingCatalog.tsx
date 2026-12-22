"use client";

import React from "react";
import { motion } from "framer-motion";
import { Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";

interface RotatingCatalogProps {
  products: Product[];
}

/**
 * A circular carousel that rotates products in 3D space.
 */
export function RotatingCatalog({ products }: RotatingCatalogProps) {
  return (
    <div className="relative h-[600px] w-full overflow-hidden flex items-center justify-center bg-[#08080A]">
      <div className="relative w-full h-full flex items-center justify-center [transform-style:preserve-3d]">
        {products.map((product, i) => {
          const angle = (i / products.length) * 360;
          
          return (
            <motion.div
              key={product.id}
              className="absolute w-[280px]"
              style={{
                transform: `rotateY(${angle}deg) translateZ(400px)`,
              }}
            >
              <ProductCard product={product} index={i} />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
