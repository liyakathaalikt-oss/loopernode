import { getGlobalContent } from "@/app/actions/content";

export const DEFAULT_BOOKING_URL =
  "https://calendly.com/arjunds-loopernode/30min";
export const DEFAULT_BOOKING_EMAIL = "arjunds@loopernode.in";

export function sanitizeBookingUrl(url: unknown): string {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
    return "";
  }
  return trimmed;
}

export async function getBookingUrl(): Promise<string> {
  try {
    const contactContent = await getGlobalContent("contact");
    const fromDb = sanitizeBookingUrl(contactContent?.bookingUrl);
    if (fromDb) return fromDb;
  } catch {
    // Fallback to env/default if DB is unavailable
  }

  return (
    sanitizeBookingUrl(
      process.env.BOOKING_URL || process.env.NEXT_PUBLIC_BOOKING_URL
    ) || DEFAULT_BOOKING_URL
  );
}

export async function getBookingEmail(): Promise<string> {
  try {
    const contactContent = await getGlobalContent("contact");
    const dbEmail =
      typeof contactContent?.bookingEmail === "string"
        ? contactContent.bookingEmail.trim()
        : "";
    if (dbEmail && dbEmail.includes("@")) return dbEmail;
  } catch {
    // Fallback to env/default if DB is unavailable
  }

  const envEmail = process.env.BOOKING_EMAIL?.trim();
  if (envEmail && envEmail.includes("@")) return envEmail;

  return DEFAULT_BOOKING_EMAIL;
}
