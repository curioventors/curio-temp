export const runtime = 'edge';

import Link from "next/link";
import type { Metadata } from "next";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Package,
  ArrowRight,
} from "lucide-react";
import { getOrderByNumber } from "@/lib/db";
import { formatInr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Order Confirmation",
};

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; gateway?: string }>;
}) {
  const sp = await searchParams;
  const order = sp.order ? await getOrderByNumber(sp.order) : null;

  if (!order) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-3xl border border-white/10 bg-[#131318] p-12 space-y-4">
          <Package className="mx-auto h-10 w-10 text-zinc-400" />
          <h1 className="font-display text-2xl font-bold text-white">
            Order Not Found
          </h1>
          <p className="text-sm text-zinc-400">
            Provide a valid order number or track your order history using your email or phone.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/orders"
              className="rounded-full bg-[#FF6B1A] px-6 py-2.5 text-sm font-semibold text-black"
            >
              Track Order
            </Link>
            <Link
              href="/products"
              className="rounded-full border border-white/15 px-6 py-2.5 text-sm text-white"
            >
              Back to Store
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isPaid = order.paymentStatus === "paid";
  const isCod = order.paymentStatus === "cod_pending";
  const isPendingGateway =
    order.paymentStatus === "pending_gateway" ||
    order.paymentStatus === "awaiting_verification";

  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-[#131318] p-6 sm:p-10 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-6">
          <div className="flex items-start gap-4">
            <div
              className={`rounded-2xl p-3 ${
                isPaid || isCod
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
              }`}
            >
              {isPaid || isCod ? (
                <CheckCircle2 className="h-7 w-7" />
              ) : (
                <Clock className="h-7 w-7" />
              )}
            </div>
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-widest text-[#FF6B1A]">
                Order Reference: {order.orderNumber}
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                {isPaid
                  ? "Payment Verified & Order Confirmed"
                  : isCod
                  ? "Cash on Delivery Order Placed"
                  : "Order Recorded — Payment Pending"}
              </h1>
            </div>
          </div>
          <span className="self-start rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono-tech text-xs uppercase text-white">
            Status: {order.orderStatus}
          </span>
        </div>

        {isPendingGateway && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-200">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-100">
                Online payment has NOT been completed or verified
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-200/90">
                {sp.gateway === "unconfigured"
                  ? "Razorpay API credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured on this server yet. Your order is safely saved with status 'pending_gateway' and will only transition to 'paid' after cryptographic gateway confirmation."
                  : "Your order awaits Razorpay/UPI confirmation. We never mark an order paid without gateway signature verification."}
              </p>
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-black/30 p-5 space-y-2 text-sm">
            <p className="font-mono-tech text-xs uppercase text-zinc-500">
              Delivery Details
            </p>
            <p className="font-semibold text-white">{order.customerName}</p>
            <p className="text-zinc-300">{order.address}</p>
            <p className="text-zinc-300">
              {order.city}, {order.state} — {order.pinCode}
            </p>
            <p className="text-zinc-400 font-mono-tech text-xs pt-1">
              {order.phone} &middot; {order.email}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/30 p-5 space-y-2 text-sm">
            <p className="font-mono-tech text-xs uppercase text-zinc-500">
              Payment &amp; Totals
            </p>
            <div className="flex justify-between text-zinc-300">
              <span>Method</span>
              <span className="font-mono-tech uppercase">
                {order.paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay / UPI"}
              </span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span>Payment Status</span>
              <span className="font-mono-tech text-[#FF6B1A]">{order.paymentStatus}</span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span>Subtotal</span>
              <span className="font-mono-tech">{formatInr(order.subtotalInr)}</span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span>Shipping</span>
              <span className="font-mono-tech">
                {order.shippingInr === 0 ? "FREE" : formatInr(order.shippingInr)}
              </span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2 font-semibold text-white">
              <span>Total (INR)</span>
              <span className="font-mono-tech text-lg text-[#FF6B1A]">
                {formatInr(order.totalInr)}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-white">
            Items Ordered
          </h2>
          <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/25">
            {order.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between gap-4 p-4 text-sm"
              >
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-12 w-14 rounded-lg object-cover"
                  />
                  <div>
                    <p className="font-medium text-white">{item.name}</p>
                    <p className="font-mono-tech text-xs text-zinc-400">
                      Qty {item.quantity} &times; {formatInr(item.priceInr)}
                    </p>
                  </div>
                </div>
                <span className="font-mono-tech font-semibold text-white">
                  {formatInr(item.priceInr * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/orders?orderNumber=${encodeURIComponent(order.orderNumber)}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3 text-sm font-semibold text-black hover:bg-[#FF7E38]"
          >
            Track This Order
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-white hover:bg-white/10"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
