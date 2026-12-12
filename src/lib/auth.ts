import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "curioventors_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export interface AdminSession {
  email: string;
  role: "admin";
  exp: number;
}

function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "ADMIN_SESSION_SECRET must be set to at least 16 characters in production."
    );
  }
  // Development-only ephemeral secret scoped to local dev when env var is omitted
  const globalKey = "__curioventors_dev_session_secret__";
  const g = globalThis as Record<string, unknown>;
  if (typeof g[globalKey] !== "string") {
    g[globalKey] = crypto.createHash("sha256").update(process.cwd() + ":curioventors-dev").digest("hex");
  }
  return g[globalKey] as string;
}

export function getAdminCredentialsConfig(): {
  email: string;
  usingDevFallback: boolean;
  configured: boolean;
} {
  const envEmail = process.env.ADMIN_EMAIL?.trim();
  const envPassword = process.env.ADMIN_PASSWORD;
  const envHash = process.env.ADMIN_PASSWORD_HASH;

  if (envEmail && (envPassword || envHash)) {
    return { email: envEmail, usingDevFallback: false, configured: true };
  }

  if (process.env.NODE_ENV === "production") {
    if (!envEmail || (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH)) {
      throw new Error("PRODUCTION_SECURITY_ERROR: Admin credentials not properly configured.");
    }
    return { email: envEmail, usingDevFallback: false, configured: true };
  }

  return {
    email: envEmail || "admin@curioventors.local",
    usingDevFallback: true,
    configured: true,
  };
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const config = getAdminCredentialsConfig();
  if (!config.configured) {
    return false;
  }
  if (!timingSafeStringEqual(email.trim().toLowerCase(), config.email.toLowerCase())) {
    return false;
  }

  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash && hash.startsWith("scrypt:")) {
    const [, salt, expectedHex] = hash.split(":");
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(password, salt, 64).toString("hex");
    return timingSafeStringEqual(derived, expectedHex);
  }

  const expectedPassword =
    process.env.ADMIN_PASSWORD ||
    (process.env.NODE_ENV !== "production" ? "curioventors-dev-admin" : "");

  if (!expectedPassword) return false;
  return timingSafeStringEqual(password, expectedPassword);
}

export function signAdminToken(email: string): string {
  const payload: AdminSession = {
    email,
    role: "admin",
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): AdminSession | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, providedSig] = token.split(".");
  if (!encoded || !providedSig) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(encoded)
      .digest("base64url");
    if (!timingSafeStringEqual(providedSig, expectedSig)) {
      return null;
    }
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSession;
    if (decoded.role !== "admin" || typeof decoded.exp !== "number" || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function getCurrentAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getCurrentAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
