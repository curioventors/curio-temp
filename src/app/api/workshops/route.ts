export const runtime = 'edge';

import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createWorkshop, listWorkshops, updateWorkshop } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ workshops: await listWorkshops() });
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body?.title || !body?.category || !body?.description) {
      return NextResponse.json(
        { error: "Title, category, and description are required." },
        { status: 400 }
      );
    }

    const workshop = await createWorkshop({
      title: String(body.title),
      category: String(body.category),
      description: String(body.description),
      skills: Array.isArray(body.skills) ? body.skills.map(String) : [],
      duration: String(body.duration || "Configurable"),
      ageGroup: String(body.ageGroup || "Schools & Colleges"),
      bannerUrl: body.bannerUrl ? String(body.bannerUrl) : null,
      isFeatured: body.isFeatured !== false,
    });

    return NextResponse.json({ workshop }, { status: 201 });
  } catch (error) {
    console.error("POST /api/workshops error:", error);
    return NextResponse.json({ error: "Failed to create workshop." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body?.id) {
      return NextResponse.json({ error: "Workshop id is required." }, { status: 400 });
    }
    const updated = await updateWorkshop(String(body.id), {
      title: body.title,
      category: body.category,
      description: body.description,
      skills: body.skills,
      duration: body.duration,
      ageGroup: body.ageGroup,
      bannerUrl: body.bannerUrl,
      isFeatured: body.isFeatured,
    });
    if (!updated) {
      return NextResponse.json({ error: "Workshop not found." }, { status: 404 });
    }
    return NextResponse.json({ workshop: updated });
  } catch (error) {
    console.error("PATCH /api/workshops error:", error);
    return NextResponse.json({ error: "Failed to update workshop." }, { status: 500 });
  }
}
