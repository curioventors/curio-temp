"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import {
  AlertTriangle,
  ArrowRight,
  CreditCard,
  Loader2,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  formatInr,
  INDIAN_STATES,
  isValidEmail,
  isValidIndianPhone,
  isValidPinCode,
} from "@/lib/format";
import { PageShell } from "@/components/motion/MotionPrimitives";
import type { PaymentMethod, StoreConfig } from "@/types";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export function CheckoutClient({
  initialStoreConfig,
  razorpayConfigured,
}: {
  initialStoreConfig: StoreConfig;
  razorpayConfigured: boolean;
}) {
  const router = useRouter();
  const { items, subtotalInr, clearCart, hydrated } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Maharashtra");
  const [pinCode, setPinCode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("razorpay_upi");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gatewayNotice, setGatewayNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!initialStoreConfig.codEnabled && paymentMethod === "cod") {
      setPaymentMethod("razorpay_upi");
    }
  }, [initialStoreConfig.codEnabled, paymentMethod]);

  const shippingInr =
    items.length === 0 || subtotalInr >= initialStoreConfig.freeShippingThresholdInr
      ? 0
      : initialStoreConfig.flatShippingInr;
  const totalInr = subtotalInr + shippingInr;

  const validate = (): string | null => {
    if (customerName.trim().length < 2) return "Enter customer full name.";
    if (!isValidIndianPhone(phone))
      return "Enter a valid 10-digit Indian mobile number.";
    if (!isValidEmail(email)) return "Enter a valid email address.";
    if (address.trim().length < 6) return "Enter complete street/house delivery address.";
    if (city.trim().length < 2) return "Enter delivery city.";
    if (state.trim().length < 2) return "Select delivery state.";
    if (!isValidPinCode(pinCode)) return "Enter a valid 6-digit PIN code.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setGatewayNotice(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          address,
          city,
          state,
          pinCode,
          paymentMethod,
          notes,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || "Unable to place order.");
        setSubmitting(false);
        return;
      }

      const order = orderData.order;

      if (paymentMethod === "cod") {
        clearCart();
        router.push(`/order-confirmation?order=${encodeURIComponent(order.orderNumber)}`);
        return;
      }

      // Razorpay / UPI path
      const rzpRes = await fetch("/api/payments/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: order.orderNumber }),
      });

      const rzpData = await rzpRes.json();

      if (!rzpRes.ok || !rzpData.configured) {
        // Honest fallback: order saved as pending_gateway; NEVER pretend payment succeeded
        clearCart();
        router.push(
          `/order-confirmation?order=${encodeURIComponent(order.orderNumber)}&gateway=unconfigured`
        );
        return;
      }

      if (!window.Razorpay) {
        setGatewayNotice(
          `Order ${order.orderNumber} created, but Razorpay Checkout SDK failed to load. You can verify or view your pending order status.`
        );
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: rzpData.keyId,
        amount: rzpData.amountPaise,
        currency: rzpData.currency,
        name: "CurioVentors",
        description: `Hardware Order ${order.orderNumber}`,
        order_id: rzpData.razorpayOrderId,
        prefill: {
          name: customerName,
          email,
          contact: phone,
        },
        theme: { color: "#FF6B1A" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderNumber: order.orderNumber,
              ...response,
            }),
          });
          if (verifyRes.ok) {
            clearCart();
            router.push(
              `/order-confirmation?order=${encodeURIComponent(order.orderNumber)}`
            );
          } else {
            setError("Payment signature verification failed. Please contact support.");
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setGatewayNotice(
              `Payment popup closed. Order ${order.orderNumber} remains pending payment.`
            );
            setSubmitting(false);
          },
        },
      });
      rzp.open();
    } catch {
      setError("Network error while creating order. Please retry.");
      setSubmitting(false);
    }
  };

  return (
    <PageShell className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {razorpayConfigured && (
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      )}

      <div className="mb-8">
        <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF6B1A]">
          Secure Checkout (INR)
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
          Delivery &amp; Payment
        </h1>
      </div>

      {!hydrated ? (
        <div className="rounded-3xl border border-white/10 bg-[#131318] p-12 text-center text-zinc-400">
          Loading checkout...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#131318] p-12 text-center">
          <h2 className="font-display text-xl font-semibold text-white">
            No items in cart
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Add hardware kits from the store before checking out.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3 text-sm font-semibold text-black"
          >
            Go to Store
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12" noValidate>
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">
                Customer &amp; Delivery Address
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Aarav Sharma"
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Phone Number (10 digits) *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Delivery Address *
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat No., Building, Street, Landmark"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    City *
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Pune"
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    State *
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="411001"
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm font-mono-tech text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Order Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery instructions or institutional GST note"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-white">
                Payment Method
              </h2>

              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                  paymentMethod === "razorpay_upi"
                    ? "border-[#FF6B1A] bg-[#FF6B1A]/10"
                    : "border-white/10 bg-black/30 hover:border-white/25"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "razorpay_upi"}
                  onChange={() => setPaymentMethod("razorpay_upi")}
                  className="mt-1 accent-[#FF6B1A]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-[#FF6B1A]" />
                    <span className="text-sm font-semibold text-white">
                      UPI / Cards / Netbanking (Razorpay)
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    {razorpayConfigured
                      ? "Powered by Razorpay with cryptographic HMAC-SHA256 verification."
                      : "Razorpay credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured yet. Selecting this saves your order as Pending Gateway Confirmation — never marked paid without gateway verification."}
                  </p>
                </div>
              </label>

              {initialStoreConfig.codEnabled && (
                <label
                  className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                    paymentMethod === "cod"
                      ? "border-[#FF6B1A] bg-[#FF6B1A]/10"
                      : "border-white/10 bg-black/30 hover:border-white/25"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-1 accent-[#FF6B1A]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-[#FF6B1A]" />
                      <span className="text-sm font-semibold text-white">
                        Cash on Delivery (COD)
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      Pay in INR upon hardware kit delivery (subject to serviceability).
                    </p>
                  </div>
                </label>
              )}

              {!razorpayConfigured && paymentMethod === "razorpay_upi" && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                  <span>
                    Gateway credentials are not set in <code>.env.local</code>. Placing this order creates a genuine pending order record without simulating payment success.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-white/10 bg-[#131318] p-6 space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">
                Order Summary
              </h2>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-12 w-14 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-white">{item.name}</p>
                        <p className="font-mono-tech text-xs text-zinc-400">
                          Qty {item.quantity} &times; {formatInr(item.priceInr)}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono-tech text-white shrink-0">
                      {formatInr(item.priceInr * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-zinc-300">
                  <span>Subtotal</span>
                  <span className="font-mono-tech">{formatInr(subtotalInr)}</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Shipping Charges</span>
                  <span className="font-mono-tech">
                    {shippingInr === 0 ? "FREE" : formatInr(shippingInr)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 text-base font-semibold text-white">
                  <span>Final Amount</span>
                  <span className="font-mono-tech text-2xl text-[#FF6B1A]">
                    {formatInr(totalInr)}
                  </span>
                </div>
              </div>

              {error && (
                <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-200">
                  {error}
                </div>
              )}

              {gatewayNotice && (
                <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                  {gatewayNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-4 text-sm font-semibold text-black transition hover:bg-[#FF7E38] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing Order...
                  </>
                ) : paymentMethod === "cod" ? (
                  <>
                    Place Cash on Delivery Order
                    <ArrowRight className="h-4 w-4" />
                  </>
                ) : razorpayConfigured ? (
                  <>
                    Pay {formatInr(totalInr)} with Razorpay / UPI
                    <ArrowRight className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Create Pending Order (Gateway Unconfigured)
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-zinc-500">
                <ShieldCheck className="h-3.5 w-3.5 text-[#FF6B1A]" />
                Server-validated inventory &amp; INR totals
              </p>
            </div>
          </aside>
        </form>
      )}
    </PageShell>
  );
}
