import crypto from "crypto";
import type { NextRequest } from "next/server";
import { getSupabaseAdminClient } from "./supabase";

/**
 * Allows `max` requests per visitor in each time window. One row per attempt is
 * written before counting, so parallel requests cannot slip past the limit.
 */
export async function isRateLimited(
  request: NextRequest,
  bucket: string,
  max: number,
  windowMinutes: number
): Promise<boolean> {
  const client = getSupabaseAdminClient();
  if (!client) return false;
  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-nf-client-connection-ip") ||
    "unknown";
  const visitor = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
  const prefix = `rl:${bucket}:${visitor}:`;
  const since = new Date(Date.now() - windowMinutes * 60_000).toISOString();

  await client.from("site_settings").delete().like("key", `${prefix}%`).lt("updated_at", since);
  const { error: insertError } = await client.from("site_settings").insert({
    key: prefix + crypto.randomUUID(),
    value_json: {},
    updated_at: new Date().toISOString(),
  });
  const { count, error } = await client
    .from("site_settings")
    .select("key", { count: "exact", head: true })
    .like("key", `${prefix}%`);
  if (insertError || error) {
    console.error("Rate limit check failed:", insertError?.message || error?.message);
    return false;
  }
  return (count ?? 0) > max;
}
