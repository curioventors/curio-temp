import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/auth";
import { getCustomerEmail } from "@/lib/customer";
import { listProducts } from "@/lib/public-data";
import { isRateLimited } from "@/lib/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase";

// Records one product view. The email comes from the verified session, never from the browser.
export async function POST(request: NextRequest) {
  const done = new NextResponse(null, { status: 204 });
  const client = getSupabaseAdminClient();
  if (!client || (await getCurrentAdminSession())) return done;
  if (await isRateLimited(request, "view", 120, 60)) return done;

  const body = await request.json().catch(() => ({}));
  const product = (await listProducts()).find((p) => p.id === body.productId);
  if (!product) return done;

  const { error } = await client.from("product_views").insert({
    product_id: product.id,
    product_name: product.name,
    customer_email: await getCustomerEmail(),
    visitor: String(body.visitor || "").slice(0, 40) || "unknown",
  });
  if (error) console.error("View tracking failed:", error.message);
  return done;
}
