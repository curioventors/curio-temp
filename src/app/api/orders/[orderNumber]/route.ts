import { NextRequest, NextResponse } from "next/server";
import { canViewOrder } from "@/lib/customer";
import { requireAdminSession } from "@/lib/auth";
import { getOrderByNumber, updateOrderStatus } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const order = await getOrderByNumber(orderNumber);
  if (!order || !(await canViewOrder(order))) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const { orderNumber } = await context.params;
    const body = await request.json();
    const updated = await updateOrderStatus(orderNumber, {
      orderStatus: body.orderStatus,
      paymentStatus: body.paymentStatus,
    });
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("PATCH /api/orders/[orderNumber] error:", error);
    return NextResponse.json({ error: "Failed to update order status." }, { status: 500 });
  }
}
