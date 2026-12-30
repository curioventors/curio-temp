import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { listOrders } from "@/lib/db";
import { getSupabaseAdminClient } from "@/lib/supabase";

const DAY = 86_400_000;

export async function GET() {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const client = getSupabaseAdminClient();
  if (!client) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const warnings: string[] = [];

  const accounts: { email: string; name: string; createdAt: string }[] = [];
  for (let page = 1; page <= 10; page++) {
    const { data, error } = await client.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) {
      warnings.push(`Accounts could not be loaded: ${error.message}`);
      break;
    }
    for (const u of data.users) {
      accounts.push({
        email: (u.email || "").toLowerCase(),
        name: u.user_metadata?.full_name || u.user_metadata?.name || "",
        createdAt: u.created_at,
      });
    }
    if (data.users.length < 1000) break;
  }

  // Views older than 90 days are removed, as the privacy policy says.
  await client.from("product_views").delete().lt("viewed_at", new Date(Date.now() - 90 * DAY).toISOString());

  const views: { productId: string; productName: string; email: string; visitor: string; at: string }[] = [];
  const since = new Date(Date.now() - 30 * DAY).toISOString();
  for (let from = 0; from < 10_000; from += 1000) {
    const { data, error } = await client
      .from("product_views")
      .select("*")
      .gte("viewed_at", since)
      .order("viewed_at", { ascending: false })
      .range(from, from + 999);
    if (error) {
      warnings.push("Product views are not set up yet. Run supabase/analytics.sql in Supabase.");
      break;
    }
    for (const v of data) {
      views.push({
        productId: v.product_id,
        productName: v.product_name,
        email: v.customer_email || "",
        visitor: v.visitor,
        at: v.viewed_at,
      });
    }
    if (data.length < 1000) break;
  }

  const orders = (await listOrders()).map((o) => ({
    orderNumber: o.orderNumber,
    name: o.customerName,
    email: o.email.toLowerCase(),
    total: o.totalInr,
    paid: o.paymentStatus === "paid",
    at: o.createdAt,
    items: o.items.map((i) => ({ name: i.name, quantity: i.quantity })),
  }));

  return NextResponse.json({ accounts, views, orders, warnings });
}
