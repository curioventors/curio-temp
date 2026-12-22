export const runtime = 'edge';

import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db";
import { getRazorpayStatus } from "@/lib/razorpay";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your CurioVentors order in INR with UPI/Razorpay or Cash on Delivery.",
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const settings = await getSiteSettings();
  const razorpay = getRazorpayStatus();

  return (
    <CheckoutClient
      initialStoreConfig={settings.store}
      razorpayConfigured={razorpay.configured}
    />
  );
}
