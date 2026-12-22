export const runtime = 'edge';

import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createGalleryItem, deleteGalleryItem, listGalleryItems } from "@/lib/db";

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category") || undefined;
  return NextResponse.json({ items: await listGalleryItems(category) });
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body?.title || !body?.eventCategory) {
      return NextResponse.json(
        { error: "Title and event category are required." },
        { status: 400 }
      );
    }

    const item = await createGalleryItem({
      title: String(body.title),
      caption: body.caption ? String(body.caption) : "",
      eventCategory: String(body.eventCategory),
      imageUrl: body.imageUrl ? String(body.imageUrl) : null,
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("POST /api/gallery error:", error);
    return NextResponse.json({ error: "Failed to add gallery item." }, { status: 500 });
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
    return NextResponse.json({ error: "Gallery item id is required." }, { status: 400 });
  }

  const deleted = await deleteGalleryItem(id);
  if (!deleted) {
    return NextResponse.json({ error: "Gallery item not found." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
