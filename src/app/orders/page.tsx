export const runtime = 'edge';

"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, PackageSearch } from "lucide-react";
import type { Order } from "@/types";
import { formatInr } from "@/lib/format";
import { PageShell } from "@/components/motion/MotionPrimitives";

function OrdersContent() {
  const sp = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(sp.get("orderNumber") || "");
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const lookup = async (params: { orderNumber?: string; email?: string }) => {
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const qs = new URLSearchParams();
      if (params.orderNumber?.trim()) qs.set("orderNumber", params.orderNumber.trim());
      else if (params.email?.trim()) qs.set("email", params.email.trim());
      else {
        setError("Enter an Order Number or Email address.");
        setLoading(false);
        return;
      }
      const res = await fetch(`/api/orders?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setOrders([]);
        setError(data.error || "No orders found.");
      } else {
        setOrders(data.orders || []);
      }
    } catch {
      setError("Failed to look up orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = sp.get("orderNumber");
    if (initial) {
      lookup({ orderNumber: initial });
    }
  }, [sp]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookup({ orderNumber, email });
  };

  return (
    <PageShell className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
          Order History &amp; Tracking
        </p>
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          Track Your CurioVentors Order
        </h1>
        <p className="text-sm text-zinc-400">
          Look up live order status and payment confirmation by Order Number or Customer Email.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-4 rounded-3xl border border-white/10 bg-[#131318] p-5 sm:grid-cols-12"
      >
        <input
          type="text"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Order Number (e.g. CV-20261212-A1B2)"
          className="sm:col-span-5 rounded-full border border-white/10 bg-black/50 px-4 py-3 text-sm font-mono-tech text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Or Customer Email"
          className="sm:col-span-4 rounded-full border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6B1A] px-5 py-3 text-sm font-semibold text-black hover:bg-[#FF7E38]"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <PackageSearch className="h-4 w-4" />
          )}
          Find Orders
        </button>
      </form>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {searched && !loading && !error && orders.length === 0 && (
        <div className="mt-8 rounded-3xl border border-white/10 bg-[#131318] p-10 text-center text-sm text-zinc-400">
          No orders matched that lookup.
        </div>
      )}

      <div className="mt-8 space-y-5">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="font-mono-tech text-sm font-bold text-[#FF6B1A]">
                  {order.orderNumber}
                </p>
                <p className="text-xs text-zinc-400">
                  Placed {new Date(order.createdAt).toLocaleString("en-IN")} &middot;{" "}
                  {order.customerName}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono-tech text-xs uppercase text-white">
                  Order: {order.orderStatus}
                </span>
                <span className="rounded-full border border-[#FF6B1A]/40 bg-[#FF6B1A]/10 px-3 py-1 font-mono-tech text-xs uppercase text-[#FF6B1A]">
                  Payment: {order.paymentStatus}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              {order.items.map((item) => (
                <div key={item.productId} className="flex justify-between text-zinc-300">
                  <span>
                    {item.name} &times; {item.quantity}
                  </span>
                  <span className="font-mono-tech">
                    {formatInr(item.priceInr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-sm">
              <span className="text-zinc-400">
                Deliver to: {order.city}, {order.state} ({order.pinCode})
              </span>
              <span className="font-mono-tech text-lg font-bold text-white">
                {formatInr(order.totalInr)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="p-12 text-zinc-400">Loading...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
