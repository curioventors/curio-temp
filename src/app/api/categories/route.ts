export const runtime = 'edge';

import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createCategory, deleteCategory, listCategories } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ categories: await listCategories() });
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body?.name?.trim()) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }
    const category = await createCategory({
      name: String(body.name),
      slug: body.slug ? String(body.slug) : undefined,
      description: body.description ? String(body.description) : "",
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories error:", error);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Category id is required." }, { status: 400 });
  }

  try {
    await deleteCategory(id);
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete category while products still reference it." },
      { status: 409 }
    );
  }
}
