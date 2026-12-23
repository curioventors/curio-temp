"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
  ArrowRight,
  PackageSearch,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useAccount } from "@/lib/use-account";
import { useCart } from "@/context/CartContext";
import { formatInr } from "@/lib/format";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Store" },
  { href: "/workshops", label: "Workshops" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/login", label: "Account" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, firstName, signOut } = useAccount();
  const navLinks = user
    ? NAV_LINKS.map((l) =>
        l.href === "/login" ? { href: "/account", label: `Hello, ${firstName}` } : l
      )
    : NAV_LINKS;
  const {
    items,
    totalItems,
    subtotalInr,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#08080A]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <BrandLogo size="md" />

          {/* Desktop nav */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const link = (
                <Link
                  href={item.href}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active ? "text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white/10 border border-white/10"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
              if (item.href !== "/account") {
                return <React.Fragment key={item.href}>{link}</React.Fragment>;
              }
              return (
                <div key={item.href} className="group relative">
                  {link}
                  <div className="invisible absolute right-0 top-full z-50 w-48 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="rounded-xl border border-white/10 bg-[#101014] p-1.5 shadow-2xl">
                      {[
                        ["/account", "My Account"],
                        ["/orders", "My Orders"],
                        ["/cart", "My Cart"],
                      ].map(([href, label]) => (
                        <Link key={href} href={href} className="block rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white">
                          {label}
                        </Link>
                      ))}
                      <button type="button" onClick={signOut} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-zinc-300 hover:bg-white/5 hover:text-white">
                        Sign out
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/orders"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/25 hover:text-white"
            >
              <PackageSearch className="h-3.5 w-3.5 text-[#FF6B1A]" />
              Track Order
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open shopping cart"
              className="relative inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141419] px-3.5 py-2 text-sm font-medium text-white transition hover:border-[#FF6B1A]/60 hover:bg-[#1B1B22]"
            >
              <ShoppingBag className="h-4 w-4 text-[#FF6B1A]" />
              <span className="hidden sm:inline">Cart</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF6B1A] px-1.5 font-mono-tech text-[11px] font-bold text-black">
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="inline-flex items-center justify-center rounded-full border border-white/10 p-2 text-zinc-300 hover:text-white md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-white/10 bg-[#0D0D11] md:hidden"
            >
              <div className="space-y-1 px-4 py-4">
                {navLinks.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${
                        active
                          ? "bg-[#FF6B1A]/15 text-[#FF6B1A] border border-[#FF6B1A]/30"
                          : "text-zinc-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  href="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white"
                >
                  Track Order / Order History
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white"
                >
                  Shopping Cart ({totalItems})
                </Link>
                {user && (
                  <button
                    type="button"
                    onClick={signOut}
                    className="block w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white"
                  >
                    Sign out
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Slide-over Cart Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDrawer}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              aria-label="Shopping Cart Drawer"
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#101014] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Your Hardware Cart
                  </h2>
                  <p className="font-mono-tech text-xs text-zinc-400">
                    {totalItems} {totalItems === 1 ? "item" : "items"} selected
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close cart drawer"
                  className="rounded-full border border-white/10 p-2 text-zinc-400 hover:border-white/25 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                {items.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center py-12">
                    <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <ShoppingBag className="h-8 w-8 text-zinc-500" />
                    </div>
                    <p className="font-display text-base font-medium text-white">
                      Your cart is empty
                    </p>
                    <p className="mt-1 text-sm text-zinc-400 max-w-xs">
                      Explore robotics kits, drones, ESP32 bundles, and electronics components.
                    </p>
                    <Link
                      href="/products"
                      onClick={closeDrawer}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-[#FF7E38]"
                    >
                      Browse Store
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex gap-4 rounded-2xl border border-white/10 bg-[#141419] p-3.5"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-20 w-24 rounded-xl object-cover bg-black/50 shrink-0"
                      />
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={closeDrawer}
                            className="text-sm font-medium text-white hover:text-[#FF6B1A] line-clamp-2"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            aria-label={`Remove ${item.name}`}
                            className="text-zinc-500 hover:text-red-400 p-1 shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-white/10 bg-black/40">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="p-1.5 text-zinc-300 hover:text-white"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-2.5 font-mono-tech text-xs text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity + 1)
                              }
                              aria-label="Increase quantity"
                              className="p-1.5 text-zinc-300 hover:text-white"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="font-mono-tech text-sm font-semibold text-white">
                            {formatInr(item.priceInr * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {items.length > 0 && (
                <div className="border-t border-white/10 bg-[#0D0D11] px-6 py-5 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-400">Subtotal (INR)</span>
                    <span className="font-mono-tech text-lg font-semibold text-white">
                      {formatInr(subtotalInr)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/cart"
                      onClick={closeDrawer}
                      className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
                    >
                      View Cart
                    </Link>
                    <Link
                      href="/checkout"
                      onClick={closeDrawer}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FF6B1A] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[#FF7E38]"
                    >
                      Checkout
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
