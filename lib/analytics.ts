declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  try {
    window.gtag("event", eventName, params || {});
  } catch {
    // Ignore analytics errors so user actions never fail
  }
}

export function trackLeadConversion(params: {
  service: string;
  source: string;
  mode?: "contact" | "pilot";
}): void {
  trackEvent("generate_lead", {
    event_category: "lead",
    service_required: params.service,
    lead_source: params.source,
    lead_mode: params.mode || "contact",
    value: 1,
    currency: "USD",
  });
}

export function trackNewsletterSignup(source: string): void {
  trackEvent("newsletter_signup", {
    event_category: "engagement",
    signup_source: source,
  });
}

export function trackCtaClick(
  label: string,
  location: string,
  destination?: string
): void {
  trackEvent("cta_click", {
    event_category: "engagement",
    cta_label: label,
    cta_location: location,
    cta_destination: destination,
  });
}
