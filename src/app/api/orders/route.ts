export const runtime = 'edge';

import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/auth";
import { createOrderRecord, getOrderByNumber, listOrders } from "@/lib/db";
import { isValidEmail, isValidIndianPhone, isValidPinCode } from "@/lib/format";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const orderNumber = sp.get("orderNumber");
  const email = sp.get("email");
  const phone = sp.get("phone");

  if (orderNumber) {
    const order = await getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ orders: [order] });
  }

  if (email || phone) {
    const orders = await listOrders({
      email: email || undefined,
      phone: phone || undefined,
    });
    return NextResponse.json({ orders });
  }

  const admin = await getCurrentAdminSession();
  if (!admin) {
    return NextResponse.json(
      { error: "Provide orderNumber or email/phone to view your orders." },
      { status: 401 }
    );
  }

  return NextResponse.json({ orders: await listOrders() });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const customerName = String(body.customerName || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    const address = String(body.address || "").trim();
    const city = String(body.city || "").trim();
    const state = String(body.state || "").trim();
    const pinCode = String(body.pinCode || "").trim();
    const paymentMethod = body.paymentMethod === "cod" ? "cod" : "razorpay_upi";

    if (customerName.length < 2) {
      return NextResponse.json({ error: "Please enter customer full name." }, { status: 400 });
    }
    if (!isValidIndianPhone(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (address.length < 6 || city.length < 2 || state.length < 2) {
      return NextResponse.json(
        { error: "Please enter complete delivery address, city, and state." },
        { status: 400 }
      );
    }
    if (!isValidPinCode(pinCode)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit PIN code." },
        { status: 400 }
      );
    }

    const items = Array.isArray(body.items)
      ? body.items.map((item: { productId: unknown; quantity: unknown }) => ({
          productId: String(item.productId || ""),
          quantity: Number(item.quantity || 1),
        }))
      : [];

    const result = await createOrderRecord({
      customerName,
      phone,
      email,
      address,
      city,
      state,
      pinCode,
      paymentMethod,
      items,
      notes: body.notes ? String(body.notes) : "",
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ order: result.order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json({ error: "Failed to place order." }, { status: 500 });
  }
}
