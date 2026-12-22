"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { CartProvider } from "@/context/CartContext";
import { MotionRoot } from "@/components/motion/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LoadingScreen } from "@/components/LoadingScreen";

export function RootLayoutClient({ children, settings }: { children: React.ReactNode, settings: Record<string, unknown> }) {
  const [loading, setLoading] = useState(true);

  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <LoadingScreen key="loader" onComplete={() => setLoading(false)} />
      ) : (
        <MotionRoot key="content">
          <CartProvider>
            <Navbar />
            <div className="flex-1">{children}</div>
            <Footer contact={settings.contact} />
          </CartProvider>
        </MotionRoot>
      )}
    </AnimatePresence>
  );
}
