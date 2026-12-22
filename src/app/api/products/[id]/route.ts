export const runtime = 'edge';

import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import {
  deleteProduct,
  getProductById,
  getProductBySlug,
  updateProduct,
} from "@/lib/db";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = (await getProductById(id)) || (await getProductBySlug(id));
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateProduct(id, {
      name: body.name,
      categorySlug: body.categorySlug,
      shortDescription: body.shortDescription,
      description: body.description,
      priceInr: body.priceInr !== undefined ? Number(body.priceInr) : undefined,
      stock: body.stock !== undefined ? Number(body.stock) : undefined,
      isSampleData: body.isSampleData,
      featured: body.featured,
      images: body.images,
      specs: body.specs,
      inTheBox: body.inTheBox,
    });
    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteProduct(id);
  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
