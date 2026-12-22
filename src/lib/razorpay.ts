import crypto from "crypto";

export interface RazorpayStatus {
  configured: boolean;
  keyId: string | null;
  missingVars: string[];
}

export function getRazorpayStatus(): RazorpayStatus {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  const missingVars: string[] = [];
  if (!keyId) missingVars.push("RAZORPAY_KEY_ID");
  if (!keySecret) missingVars.push("RAZORPAY_KEY_SECRET");

  return {
    configured: missingVars.length === 0,
    keyId: keyId || null,
    missingVars,
  };
}

export async function createRazorpayOrder(params: {
  amountInr: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<
  | { configured: false; missingVars: string[] }
  | { configured: true; razorpayOrderId: string; amountPaise: number; currency: "INR"; keyId: string }
> {
  const status = getRazorpayStatus();
  if (!status.configured || !status.keyId) {
    return { configured: false, missingVars: status.missingVars };
  }

  const amountPaise = Math.round(params.amountInr * 100);
  // Calls the REST API directly: fetch works the same on Cloudflare, Netlify and Node.
  const auth = Buffer.from(
    `${status.keyId}:${process.env.RAZORPAY_KEY_SECRET!.trim()}`
  ).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: params.receipt,
      notes: params.notes,
    }),
  });
  if (!response.ok) {
    throw new Error(`Razorpay order creation failed (${response.status}).`);
  }
  const order = (await response.json()) as { id: string; amount: number };

  return {
    configured: true,
    razorpayOrderId: order.id,
    amountPaise: Number(order.amount),
    currency: "INR",
    keyId: status.keyId,
  };
}

export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): { valid: boolean; reason?: string } {
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!secret) {
    return { valid: false, reason: "RAZORPAY_KEY_SECRET is not configured." };
  }

  const body = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  const bufExpected = Buffer.from(expected, "utf8");
  const bufProvided = Buffer.from(params.razorpaySignature, "utf8");

  if (bufExpected.length !== bufProvided.length) {
    return { valid: false, reason: "Invalid Razorpay signature length." };
  }

  const valid = crypto.timingSafeEqual(bufExpected, bufProvided);
  return valid ? { valid: true } : { valid: false, reason: "Signature mismatch." };
}
