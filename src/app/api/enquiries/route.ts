import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createEnquiry, listEnquiries, updateEnquiryStatus } from "@/lib/db";
import { isRateLimited } from "@/lib/rate-limit";
import { isValidEmail, isValidIndianPhone } from "@/lib/format";

export async function GET() {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }
  return NextResponse.json({ enquiries: await listEnquiries() });
}

export async function POST(request: NextRequest) {
  try {
    if (await isRateLimited(request, "enquiry", 5, 60)) {
      return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
    }
    const body = await request.json();
    const type = body?.type === "workshop" ? "workshop" : "contact";
    const institutionName = String(body?.institutionName || "").trim();
    const contactPerson = String(body?.contactPerson || "").trim();
    const email = String(body?.email || "").trim();
    const phone = String(body?.phone || "").trim();
    const workshopInterest = String(body?.workshopInterest || "").trim();
    const message = String(body?.message || "").trim();

    if (type === "workshop" && institutionName.length < 2) {
      return NextResponse.json(
        { error: "Please enter the school or college institution name." },
        { status: 400 }
      );
    }
    if (contactPerson.length < 2) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!isValidIndianPhone(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian phone number." },
        { status: 400 }
      );
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: "Please include a message (at least 10 characters)." },
        { status: 400 }
      );
    }

    const enquiry = await createEnquiry({
      type,
      institutionName,
      contactPerson,
      email,
      phone,
      workshopInterest,
      message,
    });

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch (error) {
    console.error("POST /api/enquiries error:", error);
    return NextResponse.json({ error: "Failed to submit enquiry." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body?.id || !["new", "contacted", "archived"].includes(body?.status)) {
      return NextResponse.json({ error: "Valid enquiry id and status required." }, { status: 400 });
    }
    const updated = await updateEnquiryStatus(String(body.id), body.status);
    if (!updated) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    return NextResponse.json({ enquiry: updated });
  } catch (error) {
    console.error("PATCH /api/enquiries error:", error);
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }
}
