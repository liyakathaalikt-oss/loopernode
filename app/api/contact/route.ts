import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getClientIp,
  isRateLimited,
  saveLeadToDatabase,
  sendLeadEmails,
} from "@/lib/lead-notifications";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address").max(254),
  company: z.string().max(200).optional().default(""),
  phone: z.string().max(30).optional().default(""),
  service: z.string().min(1, "Please select a service").max(100),
  message: z.string().min(10, "Message must be at least 10 characters").max(5000),
  honeypot: z.string().max(0).optional(),
});

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ?? "Validation failed";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    if (parsed.data.honeypot) {
      return NextResponse.json({ success: true });
    }

    const leadPayload = {
      name: parsed.data.name,
      email: parsed.data.email,
      company: parsed.data.company,
      phone: parsed.data.phone,
      serviceRequired: parsed.data.service,
      projectDesc: parsed.data.message,
      source: "Contact API",
    };

    const leadId = await saveLeadToDatabase(leadPayload);
    const emailResult = await sendLeadEmails(leadPayload);

    if (!emailResult.smtpConfigured) {
      return NextResponse.json(
        { error: "Server configuration error. Please try again later." },
        { status: 500 }
      );
    }

    if (!emailResult.internalSent) {
      return NextResponse.json({
        success: true,
        leadId,
        message: "Message received, but email notification may be delayed.",
      });
    }

    return NextResponse.json({
      success: true,
      leadId,
      autoReplySent: emailResult.clientAutoReplySent,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[Contact API] Unhandled error:", msg);
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 500 }
    );
  }
}
