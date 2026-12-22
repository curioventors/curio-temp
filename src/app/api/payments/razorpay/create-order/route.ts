import { NextRequest, NextResponse } from "next/server";
import { attachRazorpayOrder, getOrderByNumber } from "@/lib/db";
import { createRazorpayOrder, getRazorpayStatus } from "@/lib/razorpay";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const orderNumber = String(body?.orderNumber || "").trim();
    if (!orderNumber) {
      return NextResponse.json({ error: "orderNumber is required." }, { status: 400 });
    }

    const order = await getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.paymentMethod !== "razorpay_upi") {
      return NextResponse.json(
        { error: "Order payment method is not Razorpay/UPI." },
        { status: 400 }
      );
    }

    if (order.paymentStatus === "paid") {
      return NextResponse.json({ error: "This order is already paid." }, { status: 409 });
    }

    // Reuse the gateway order on a retry, so an earlier payment still matches.
    const status = getRazorpayStatus();
    if (order.razorpayOrderId && status.configured) {
      return NextResponse.json({
        configured: true,
        orderNumber: order.orderNumber,
        razorpayOrderId: order.razorpayOrderId,
        amountPaise: Math.round(order.totalInr * 100),
        currency: "INR",
        keyId: status.keyId,
      });
    }

    const rzpResult = await createRazorpayOrder({
      amountInr: order.totalInr,
      receipt: order.orderNumber,
      notes: {
        customerName: order.customerName,
        email: order.email,
      },
    });

    if (!rzpResult.configured) {
      return NextResponse.json(
        {
          configured: false,
          missingVars: rzpResult.missingVars,
          orderNumber: order.orderNumber,
          paymentStatus: order.paymentStatus,
          message:
            "Payment gateway credentials are not configured yet. Order is saved as pending_gateway and has NOT been marked as paid.",
        },
        { status: 503 }
      );
    }

    await attachRazorpayOrder(order.orderNumber, rzpResult.razorpayOrderId);

    return NextResponse.json({
      configured: true,
      orderNumber: order.orderNumber,
      razorpayOrderId: rzpResult.razorpayOrderId,
      amountPaise: rzpResult.amountPaise,
      currency: rzpResult.currency,
      keyId: rzpResult.keyId,
    });
  } catch (error) {
    console.error("POST /api/payments/razorpay/create-order error:", error);
    return NextResponse.json(
      { error: "Unable to initialize Razorpay order." },
      { status: 500 }
    );
  }
}
