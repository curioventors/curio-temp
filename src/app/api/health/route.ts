export const runtime = 'edge';

import { NextResponse } from "next/server";
import { getRazorpayStatus } from "@/lib/razorpay";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getAdminCredentialsConfig } from "@/lib/auth";

export async function GET() {
  const razorpay = getRazorpayStatus();
  const admin = getAdminCredentialsConfig();

  return NextResponse.json({
    ok: true,
    storageMode: isSupabaseConfigured() ? "supabase-storage" : "unconfigured",
    databaseMode: isSupabaseConfigured() ? "supabase-postgres" : "seed-fallback",
    supabaseConfigured: isSupabaseConfigured(),
    razorpayConfigured: razorpay.configured,
    razorpayMissingVars: razorpay.missingVars,
    adminConfigured: admin.configured,
    adminUsingDevFallback: admin.usingDevFallback,
  });
}
