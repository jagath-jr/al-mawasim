"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export default function ConversionLinks() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link || event.defaultPrevented) return;

      const conversion = link.getAttribute("data-conversion");
      if (link.matches('a[href^="tel:" i]')) {
        if (link.getAttribute("data-conversion-location") === "footer_cta") {
          trackEvent("click_to_call", { location: "footer_cta" });
        } else {
          trackEvent("click_to_call");
        }
      } else if (conversion === "whatsapp_click" || conversion === "directions_click") {
        trackEvent(conversion);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
