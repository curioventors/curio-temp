export const runtime = 'edge';

import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createProduct, listProducts } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const search = sp.get("search") || undefined;
    const category = sp.get("category") || undefined;
    const minPriceRaw = sp.get("minPrice");
    const maxPriceRaw = sp.get("maxPrice");
    const sortParam = sp.get("sort");
    const featuredOnly = sp.get("featured") === "true";

    const sort =
      sortParam === "price_asc" || sortParam === "price_desc" || sortParam === "newest"
        ? sortParam
        : "newest";

    const products = await listProducts({
      search,
      category,
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      sort,
      featuredOnly,
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to load products." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body?.name || !body?.categorySlug || typeof body?.priceInr !== "number") {
      return NextResponse.json(
        { error: "Product name, category, and numeric price in INR are required." },
        { status: 400 }
      );
    }

    const product = await createProduct({
      name: String(body.name),
      slug: body.slug ? String(body.slug) : undefined,
      categorySlug: String(body.categorySlug),
      shortDescription: String(body.shortDescription || ""),
      description: String(body.description || body.shortDescription || ""),
      priceInr: Number(body.priceInr),
      stock: Number(body.stock ?? 0),
      isSampleData: body.isSampleData !== false,
      featured: Boolean(body.featured),
      images: Array.isArray(body.images) ? body.images.map(String) : [],
      specs: Array.isArray(body.specs) ? body.specs : [],
      inTheBox: Array.isArray(body.inTheBox) ? body.inTheBox.map(String) : [],
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
