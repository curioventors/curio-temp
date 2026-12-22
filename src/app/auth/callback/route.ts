export const runtime = 'edge';

import { createServerClient, type CookieOptions } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.redirect(`${requestUrl.origin}/login?error=auth_not_configured`);
  }

  if (code) {
    const cookieStore = await cookies();
    const pendingCookies: { name: string; value: string; options: CookieOptions }[] = [];

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            pendingCookies.push({ name, value, options });
            try {
              cookieStore.set(name, value, options);
            } catch {
              // Ignored if headers are immutable; cookies are applied on the redirect response below.
            }
          });
        },
      },
    });

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    const redirectUrl = error
      ? `${requestUrl.origin}/login?error=oauth_callback_failed`
      : requestUrl.origin;
    const response = NextResponse.redirect(redirectUrl);

    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });

    return response;
  }

  return NextResponse.redirect(requestUrl.origin);
}
