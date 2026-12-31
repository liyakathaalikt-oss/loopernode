import nodemailer from "nodemailer";
import prisma from "@/lib/prisma";
import { getBookingEmail, getBookingUrl } from "@/lib/booking";

export interface LeadSubmissionPayload {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  country?: string;
  serviceRequired: string;
  projectDesc: string;
  estimatedVolume?: string;
  timeline?: string;
  source?: string;
  preferredSlotIso?: string;
  bookingTimezone?: string;
}

const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;

export function getClientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    "unknown"
  );
}

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now - entry.lastReset > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }

  entry.count += 1;
  return false;
}

export function sanitizeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

function formatIcsDateUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function buildCalendarInviteIcs(params: {
  startIso: string;
  clientName: string;
  clientEmail: string;
  organizerEmail: string;
  serviceRequired: string;
}): string | null {
  const start = new Date(params.startIso);
  if (Number.isNaN(start.getTime())) return null;

  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const uid = `loopernode-${start.getTime()}@loopernode.in`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Loopernode//Discovery Call//EN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${formatIcsDateUtc(new Date())}`,
    `DTSTART:${formatIcsDateUtc(start)}`,
    `DTEND:${formatIcsDateUtc(end)}`,
    `SUMMARY:Loopernode 30-Min Discovery Call (${params.serviceRequired})`,
    `DESCRIPTION:Discovery call with ${params.clientName} (${params.clientEmail}) regarding ${params.serviceRequired}.`,
    `ORGANIZER;CN=Arjun (Loopernode):mailto:${params.organizerEmail}`,
    `ATTENDEE;CN=${params.clientName};RSVP=TRUE:mailto:${params.clientEmail}`,
    `ATTENDEE;CN=Arjun (Loopernode);RSVP=TRUE:mailto:${params.organizerEmail}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function isDiscoveryCallLead(data: LeadSubmissionPayload): boolean {
  const src = (data.source || "").toLowerCase();
  return src.includes("discovery call");
}

function buildInternalEmailHtml(
  data: LeadSubmissionPayload,
  submittedAt: string
): string {
  const isCall = isDiscoveryCallLead(data);
  const heading = isCall
    ? "New 30-Min Discovery Call Booking"
    : "New Enterprise Lead";
  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:12px 0;border-bottom:1px solid #eef0f3;">
        <p style="margin:0;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;font-weight:600;">${label}</p>
        <p style="margin:4px 0 0;color:#111827;font-size:15px;">${value}</p>
      </td>
    </tr>`;

  const optionalText = (val?: string) =>
    val && val.trim()
      ? sanitizeHtml(val.trim())
      : '<span style="color:#9ca3af;">Not provided</span>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Enterprise Lead</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f7;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7;padding:36px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:28px 36px;">
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">${heading}</h1>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.88);font-size:14px;">Captured via ${sanitizeHtml(data.source || "Website Form")}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 36px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                ${row("Full Name", sanitizeHtml(data.name))}
                ${row("Email", `<a href="mailto:${sanitizeHtml(data.email)}" style="color:#6366f1;text-decoration:none;">${sanitizeHtml(data.email)}</a>`)}
                ${row("Company", optionalText(data.company))}
                ${row("Phone", optionalText(data.phone))}
                ${row("Country", optionalText(data.country))}
                ${row("Service Required", `<span style="display:inline-block;background:#eef2ff;color:#6366f1;padding:4px 12px;border-radius:20px;font-size:13px;font-weight:600;">${sanitizeHtml(data.serviceRequired)}</span>`)}
                ${row("Estimated Volume", optionalText(data.estimatedVolume))}
                ${row("Timeline", optionalText(data.timeline))}
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #eef0f3;">
                    <p style="margin:0;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;font-weight:600;">Project Description</p>
                    <p style="margin:8px 0 0;color:#111827;font-size:15px;line-height:1.6;background:#f9fafb;padding:14px;border-radius:8px;white-space:pre-wrap;">${sanitizeHtml(data.projectDesc)}</p>
                  </td>
                </tr>
                ${row("Submitted At", sanitizeHtml(submittedAt))}
              </table>
              <p style="margin:20px 0 0;font-size:13px;color:#4b5563;">
                Manage this lead in <a href="https://www.loopernode.in/admin/leads" style="color:#6366f1;font-weight:600;">Loopernode Lead CRM</a>.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildClientConfirmationHtml(
  data: LeadSubmissionPayload,
  bookingUrl?: string
): string {
  const firstName = sanitizeHtml(data.name.trim().split(/\s+/)[0] || "there");
  const service = sanitizeHtml(data.serviceRequired);
  const slotBlock =
    isDiscoveryCallLead(data) && data.timeline
      ? `<div style="margin:0 0 18px;padding:14px 16px;border-radius:8px;background:#eef2ff;border:1px solid #c7d2fe;color:#1e1b4b;font-size:14px;">
           <strong>Requested Call Time:</strong> ${sanitizeHtml(data.timeline.replace(/^Call:\s*/i, ""))}<br/>
           <span style="font-size:13px;color:#4338ca;">A calendar invite (.ics) is attached to this email.</span>
         </div>`
      : "";
  const bookingBlock = bookingUrl
    ? `<p style="margin:0 0 18px;">
         <a href="${sanitizeHtml(bookingUrl)}" style="display:inline-block;background:#4f46e5;color:#ffffff;padding:11px 20px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Book a 30-Min Call on Calendly</a>
       </p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>We Received Your Inquiry — Loopernode</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f7;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7;padding:36px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#0f172a,#312e81);padding:28px 36px;">
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">Thank you for contacting Loopernode</h1>
              <p style="margin:6px 0 0;color:#c7d2fe;font-size:14px;">Enterprise AI Data Solutions</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 36px;color:#1f2937;font-size:15px;line-height:1.65;">
              <p style="margin:0 0 14px;">Hi ${firstName},</p>
              <p style="margin:0 0 14px;">
                We have received your inquiry regarding <strong>${service}</strong>. A solutions specialist from our team is reviewing your requirements and will respond within <strong>24 business hours</strong>.
              </p>
              ${slotBlock}
              ${bookingBlock}
              <p style="margin:0 0 18px;">
                If you would like to share dataset guidelines, sample requirements, or an NDA right away, simply reply to this email.
              </p>
              <p style="margin:0 0 6px;font-size:13px;color:#6b7280;">Explore while you wait:</p>
              <p style="margin:0;">
                <a href="https://www.loopernode.in/case-studies" style="color:#4f46e5;text-decoration:none;font-weight:600;">Case Studies</a>
                &nbsp;&middot;&nbsp;
                <a href="https://www.loopernode.in/services" style="color:#4f46e5;text-decoration:none;font-weight:600;">AI Data Services</a>
                &nbsp;&middot;&nbsp;
                <a href="https://www.loopernode.in/security" style="color:#4f46e5;text-decoration:none;font-weight:600;">Security &amp; Compliance</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background:#f9fafb;padding:18px 36px;border-top:1px solid #eef0f3;color:#6b7280;font-size:12px;">
              Loopernode &middot; <a href="https://www.loopernode.in" style="color:#4f46e5;text-decoration:none;">www.loopernode.in</a> &middot; info@loopernode.in
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function saveLeadToDatabase(
  data: LeadSubmissionPayload
): Promise<string | null> {
  try {
    const lead = await prisma.lead.create({
      data: {
        name: data.name.trim(),
        company: data.company?.trim() || null,
        email: data.email.trim(),
        country: data.country?.trim() || null,
        phone: data.phone?.trim() || null,
        serviceRequired: data.serviceRequired.trim(),
        projectDesc: data.projectDesc.trim(),
        estimatedVolume: data.estimatedVolume?.trim() || null,
        timeline: data.timeline?.trim() || null,
        source: data.source?.trim() || "Website Form",
        status: "NEW",
      },
    });
    return lead.id;
  } catch (error) {
    console.error("[Lead CRM] Failed to persist lead to database:", error);
    return null;
  }
}

export async function sendLeadEmails(data: LeadSubmissionPayload): Promise<{
  internalSent: boolean;
  clientAutoReplySent: boolean;
  smtpConfigured: boolean;
}> {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const contactEmail = process.env.CONTACT_EMAIL || "info@loopernode.in";

  if (!smtpHost || !smtpPort || !smtpUser || !smtpPass || !contactEmail) {
    console.warn("[Lead Email] Missing SMTP environment variables.");
    return {
      internalSent: false,
      clientAutoReplySent: false,
      smtpConfigured: false,
    };
  }

  const portNum = Number(smtpPort);
  const secure =
    process.env.SMTP_SECURE === "true" || (!process.env.SMTP_SECURE && portNum === 465);

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: portNum,
    secure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const submittedAt = new Date().toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "long",
    timeZone: "Asia/Kolkata",
  });

  const isCall = isDiscoveryCallLead(data);
  const [bookingUrl, bookingEmail] = await Promise.all([
    getBookingUrl(),
    isCall ? getBookingEmail() : Promise.resolve(""),
  ]);
  const internalRecipient = isCall && bookingEmail ? bookingEmail : contactEmail;

  const icsContent =
    isCall && data.preferredSlotIso
      ? buildCalendarInviteIcs({
          startIso: data.preferredSlotIso,
          clientName: data.name,
          clientEmail: data.email,
          organizerEmail: internalRecipient,
          serviceRequired: data.serviceRequired,
        })
      : null;

  const calendarAttachment = icsContent
    ? [
        {
          filename: "loopernode-discovery-call.ics",
          content: icsContent,
          contentType: "text/calendar; method=REQUEST; charset=UTF-8",
        },
      ]
    : undefined;

  let internalSent = false;
  let clientAutoReplySent = false;

  try {
    await transporter.sendMail({
      from: `"Loopernode Leads" <${smtpUser}>`,
      to: internalRecipient,
      replyTo: data.email,
      subject: isCall
        ? `New Discovery Call Booking: ${data.name}${data.company ? ` (${data.company})` : ""}`
        : `New Enterprise Lead: ${data.company ? `${data.company} - ` : ""}${data.serviceRequired}`,
      html: buildInternalEmailHtml(data, submittedAt),
      attachments: calendarAttachment,
    });
    internalSent = true;
  } catch (error) {
    console.error("[Lead Email] Failed to send internal notification:", error);
  }

  try {
    await transporter.sendMail({
      from: `"Loopernode Team" <${smtpUser}>`,
      to: data.email,
      replyTo: internalRecipient,
      subject: isCall
        ? "Your 30-Min Discovery Call Request — Loopernode"
        : "We received your inquiry — Loopernode",
      html: buildClientConfirmationHtml(data, bookingUrl),
      attachments: calendarAttachment,
    });
    clientAutoReplySent = true;
  } catch (error) {
    console.error("[Lead Email] Failed to send client confirmation:", error);
  }

  return { internalSent, clientAutoReplySent, smtpConfigured: true };
}
