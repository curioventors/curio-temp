export const runtime = 'edge';

import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getSiteSettings, updateSiteSetting } from "@/lib/db";
import type { SiteSettingsBundle } from "@/types";

export async function GET() {
  return NextResponse.json({ settings: await getSiteSettings() });
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const key = body?.key as keyof SiteSettingsBundle | undefined;
    if (!key || !["achievements", "homepage", "contact", "store"].includes(key)) {
      return NextResponse.json({ error: "Valid setting key is required." }, { status: 400 });
    }
    const updated = await updateSiteSetting(key, body.value);
    return NextResponse.json({ settings: updated });
  } catch (error) {
    console.error("PATCH /api/settings error:", error);
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}
