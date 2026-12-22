export const runtime = 'edge';

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatInr } from "@/lib/format";
import { PageShell } from "@/components/motion/MotionPrimitives";
import type { StoreConfig } from "@/types";

export default function CartPage() {
  const { items, subtotalInr, updateQuantity, removeItem, clearCart, hydrated } =
    useCart();
  const [storeConfig, setStoreConfig] = useState<StoreConfig>({
    codEnabled: true,
    flatShippingInr: 99,
    freeShippingThresholdInr: 1999,
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data?.settings?.store) setStoreConfig(data.settings.store);
      })
      .catch(() => {});
  }, []);

  const shippingInr =
    items.length === 0 || subtotalInr >= storeConfig.freeShippingThresholdInr
      ? 0
      : storeConfig.flatShippingInr;
  const totalInr = subtotalInr + shippingInr;

  return (
    <PageShell className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
            Hardware Order
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Shopping Cart
          </h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-mono-tech uppercase tracking-wider text-zinc-400 hover:text-red-400"
          >
            Clear Cart
          </button>
        )}
      </div>

      {!hydrated ? (
        <div className="mt-10 rounded-3xl border border-white/10 bg-[#121216] p-12 text-center text-zinc-400">
          Loading cart...
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-white/10 bg-[#121216] p-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
            <ShoppingBag className="h-7 w-7 text-zinc-400" />
          </div>
          <h2 className="font-display text-xl font-semibold text-white">
            Your shopping cart is empty
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Add robotics kits, drones, ESP32 boards, or electronics components to get started.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#FF7E38]"
          >
            Explore Store
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#131318] p-5 sm:flex-row sm:items-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-32 rounded-2xl object-cover bg-black/40 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-display text-lg font-semibold text-white hover:text-[#FF6B1A]"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 font-mono-tech text-xs text-zinc-400">
                    Unit Price: {formatInr(item.priceInr)} &middot; Max available: {item.stock}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-6 sm:justify-end">
                  <div className="inline-flex items-center rounded-full border border-white/15 bg-black/50">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-2 text-zinc-300 hover:text-white"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center font-mono-tech text-sm text-white">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-2 text-zinc-300 hover:text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="w-24 text-right font-mono-tech text-base font-bold text-white">
                    {formatInr(item.priceInr * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-full p-2 text-zinc-500 hover:bg-white/5 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-5">
              <h2 className="font-display text-xl font-semibold text-white">
                Order Summary
              </h2>

              <div className="space-y-3 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-zinc-300">
                  <span>Subtotal</span>
                  <span className="font-mono-tech">{formatInr(subtotalInr)}</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Shipping</span>
                  <span className="font-mono-tech">
                    {shippingInr === 0 ? "FREE" : formatInr(shippingInr)}
                  </span>
                </div>
                <p className="text-xs text-zinc-500">
                  Free shipping on orders above{" "}
                  {formatInr(storeConfig.freeShippingThresholdInr)}.
                </p>
                <div className="flex justify-between border-t border-white/10 pt-3 text-base font-semibold text-white">
                  <span>Total (INR)</span>
                  <span className="font-mono-tech text-xl text-[#FF6B1A]">
                    {formatInr(totalInr)}
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-[#FF7E38]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </PageShell>
  );
}
