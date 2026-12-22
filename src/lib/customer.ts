import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { getCurrentAdminSession } from "@/lib/auth";
import type { Order } from "@/types";

/** Email of the signed-in customer, only if Supabase has verified it. */
export async function getCustomerEmail(): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  const store = await cookies();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server components cannot set cookies.
        }
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  return user?.email && user.email_confirmed_at ? user.email.toLowerCase() : null;
}

// New order numbers carry 48 random bits, so knowing one works like a private link.
const UNGUESSABLE = /^CV-\d{8}-[0-9A-F]{12}$/i;

export async function canViewOrder(order: Order): Promise<boolean> {
  if (UNGUESSABLE.test(order.orderNumber)) return true;
  if (await getCurrentAdminSession()) return true;
  return (await getCustomerEmail()) === order.email.toLowerCase();
}
