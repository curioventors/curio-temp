export const runtime = 'edge';

import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumber, markOrderPaid } from "@/lib/db";
import { verifyRazorpaySignature } from "@/lib/razorpay";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const orderNumber = String(body?.orderNumber || "").trim();
    const razorpayOrderId = String(body?.razorpay_order_id || "").trim();
    const razorpayPaymentId = String(body?.razorpay_payment_id || "").trim();
    const razorpaySignature = String(body?.razorpay_signature || "").trim();

    if (!orderNumber || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        { error: "Missing required Razorpay verification fields." },
        { status: 400 }
      );
    }

    const order = await getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.razorpayOrderId && order.razorpayOrderId !== razorpayOrderId) {
      return NextResponse.json(
        { error: "Razorpay order ID mismatch." },
        { status: 400 }
      );
    }

    const verification = verifyRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!verification.valid) {
      return NextResponse.json(
        { verified: false, error: verification.reason || "Signature verification failed." },
        { status: 400 }
      );
    }

    const updated = await markOrderPaid({
      orderNumber: order.orderNumber,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    return NextResponse.json({ verified: true, order: updated });
  } catch (error) {
    console.error("POST /api/payments/razorpay/verify error:", error);
    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 }
    );
  }
}
