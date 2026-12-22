import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumber, markOrderPaid } from "@/lib/db";

// Razorpay calls this even if the customer closes the browser after paying.
export async function POST(request: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret) return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });

  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  if (
    signature.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  ) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const event = JSON.parse(raw);
  if (event.event === "order.paid") {
    const gatewayOrder = event.payload.order.entity;
    const payment = event.payload.payment.entity;
    const order = await getOrderByNumber(String(gatewayOrder.receipt || ""));
    if (order && order.razorpayOrderId === gatewayOrder.id) {
      await markOrderPaid({
        orderNumber: order.orderNumber,
        razorpayOrderId: gatewayOrder.id,
        razorpayPaymentId: payment.id,
        razorpaySignature: signature,
      });
    }
  }
  return NextResponse.json({ ok: true });
}
