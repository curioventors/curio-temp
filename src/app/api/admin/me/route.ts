export const runtime = 'edge';

import { NextResponse } from "next/server";
import { getAdminCredentialsConfig, getCurrentAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentAdminSession();
  const config = getAdminCredentialsConfig();

  if (!session) {
    return NextResponse.json(
      {
        authenticated: false,
        usingDevFallback: config.usingDevFallback,
        devHintEmail: config.usingDevFallback ? config.email : undefined,
      },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    email: session.email,
    role: session.role,
  });
}
