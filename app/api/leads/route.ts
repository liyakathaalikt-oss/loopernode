import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getClientIp,
  isRateLimited,
  saveLeadToDatabase,
  sendLeadEmails,
} from "@/lib/lead-notifications";

const leadSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Please enter a valid email address").max(254),
  company: z.string().max(200).optional().default(""),
  phone: z.string().max(30).optional().default(""),
  country: z.string().max(100).optional().default(""),
  serviceRequired: z.string().min(1, "Please select a service").max(100),
  estimatedVolume: z.string().max(100).optional().default(""),
  timeline: z.string().max(100).optional().default(""),
  projectDesc: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(5000),
  source: z.string().max(200).optional().default("Website Form"),
  preferredSlotIso: z.string().max(64).optional().default(""),
  bookingTimezone: z.string().max(100).optional().default(""),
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
    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ??
        "Name, email, and service requirement are required fields.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    if (parsed.data.honeypot) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const leadId = await saveLeadToDatabase(parsed.data);
    const emailResult = await sendLeadEmails(parsed.data);

    if (!leadId && !emailResult.internalSent) {
      return NextResponse.json(
        { error: "Unable to record your inquiry right now. Please email info@loopernode.in." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        leadId,
        autoReplySent: emailResult.clientAutoReplySent,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Leads API] Error processing lead:", error);
    return NextResponse.json(
      { error: "Internal server error while processing lead." },
      { status: 500 }
    );
  }
}
