type LeadForm = "homepage_quote" | "contact";
type LinkEvent = "whatsapp_click" | "directions_click";
type AnalyticsEvent =
  | [event: "generate_lead", params: { form_name: LeadForm }]
  | [event: "click_to_call", params?: { location: "footer_cta" }]
  | [event: LinkEvent];

export function trackEvent(...args: AnalyticsEvent): void {
  if (typeof window === "undefined") return;

  const analyticsWindow = window as Window & {
    gtag?: (command: "event", event: AnalyticsEvent[0], params: Record<string, string>) => void;
  };

  // Only send fixed identifiers, never form fields or clicked URLs.
  const [event, params] = args;
  try {
    if (event === "generate_lead") {
      analyticsWindow.gtag?.("event", event, { form_name: params.form_name });
    } else if (event === "click_to_call" && params) {
      analyticsWindow.gtag?.("event", event, { location: params.location });
    } else {
      analyticsWindow.gtag?.("event", event, {});
    }
  } catch {
    // Analytics must not interrupt the underlying action.
  }
}
