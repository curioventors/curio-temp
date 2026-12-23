"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAccount } from "@/lib/use-account";
import { formatInr } from "@/lib/format";
import type { Order } from "@/types";

export default function AccountPage() {
  const { user, fullName, signOut } = useAccount();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/orders?mine=1")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load your orders.");
        setOrders(data.orders);
      })
      .catch((err) => setError(err.message));
  }, []);

  const card = "rounded-2xl border border-white/10 bg-[#141419] p-5";

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-white">
        {user ? `Hello, ${fullName}` : "My Account"}
      </h1>
      <p className="mt-2 text-zinc-400">
        {user ? `Welcome to CurioVentors. Signed in as ${user.email}.` : "Your profile and orders."}
      </p>

      <h2 className="mt-10 mb-4 font-display text-xl font-semibold text-white">Your orders</h2>
      {error && (
        <p className={`${card} text-sm text-zinc-300`}>
          {error} <Link href="/login" className="text-[#FF6B1A] underline">Log in</Link>
        </p>
      )}
      {!error && orders === null && <p className="text-sm text-zinc-400">Loading...</p>}
      {orders?.length === 0 && (
        <p className={`${card} text-sm text-zinc-300`}>
          No orders yet. <Link href="/products" className="text-[#FF6B1A] underline">Browse the store</Link>
        </p>
      )}
      <ul className="space-y-3">
        {orders?.map((order) => (
          <li key={order.orderNumber}>
            <Link
              href={`/orders?orderNumber=${encodeURIComponent(order.orderNumber)}`}
              className={`${card} flex items-center justify-between gap-4 hover:border-[#FF6B1A]/60`}
            >
              <span>
                <span className="block font-mono-tech text-sm text-white">{order.orderNumber}</span>
                <span className="block text-xs text-zinc-400">
                  {order.items.map((i) => `${i.name} x ${i.quantity}`).join(", ")}
                </span>
                <span className="block text-xs text-zinc-500">
                  {new Date(order.createdAt).toLocaleDateString("en-IN")} ·{" "}
                  {order.orderStatus.replace(/_/g, " ")} · {order.paymentStatus.replace(/_/g, " ")}
                </span>
              </span>
              <span className="font-mono-tech text-sm font-semibold text-white">
                {formatInr(order.totalInr)}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {user && (
        <button
          type="button"
          onClick={signOut}
          className="mt-8 rounded-full border border-white/15 px-5 py-2.5 text-sm text-white hover:bg-white/10"
        >
          Sign out
        </button>
      )}
    </div>
  );
}
