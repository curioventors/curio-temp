"use client";

import React, { useRef } from "react";
import { motion, useSpring, useMotionValue, useAnimationFrame } from "framer-motion";
import { Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";

interface RotatingCatalogProps {
  products: Product[];
}

/**
 * A circular carousel that rotates products in 3D space.
 */
export function RotatingCatalog({ products }: RotatingCatalogProps) {
  const rotation = useMotionValue(0);
  const smoothRotation = useSpring(rotation, { damping: 50, stiffness: 400 });

  useAnimationFrame(() => {
    rotation.set(rotation.get() + 0.15);
  });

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
                rotateY: smoothRotation,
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
