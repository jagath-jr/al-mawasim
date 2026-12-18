import type { ContactSettings } from "@prisma/client";
import { BUSINESS_HOURS, isConfirmedBusinessSchedule, isShowroomAddress, SHOWROOM_ADDRESS } from "@/lib/business-info";
import { absoluteUrl, BUSINESS_ID, COMPANY_NAME, SITE_NAME, SOCIAL_PREVIEW_PATH } from "@/lib/seo";
import JsonLd from "./JsonLd";

export default async function BusinessSeo({ settings }: { settings: Promise<ContactSettings> }) {
  const contact = await settings;
  const streetAddress = contact.address.trim();
  const address = isShowroomAddress(streetAddress) ? SHOWROOM_ADDRESS : { streetAddress };

  const sameAs = [contact.instagram, contact.facebook, contact.tiktok,
    contact.youtube, contact.linkedin, contact.xUrl].filter((url) => /^https?:\/\//i.test(url));

  return <JsonLd data={{
    "@context": "https://schema.org",
    "@type": "HomeGoodsStore",
    "@id": BUSINESS_ID,
    name: COMPANY_NAME,
    alternateName: SITE_NAME,
    url: absoluteUrl("/"),
    image: absoluteUrl(SOCIAL_PREVIEW_PATH),
    logo: absoluteUrl("/AL MAWASIM LOGO (1).png"),
    telephone: contact.phone1.replace(/[^+\d]/g, ""),
    email: contact.email.trim(),
    ...(streetAddress ? { address: { "@type": "PostalAddress", ...address } } : {}),
    // Omit structured hours when the CMS contains an unrecognized schedule.
    ...(isConfirmedBusinessSchedule(contact.workingHours) ? {
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: BUSINESS_HOURS.dayOfWeek,
        opens: BUSINESS_HOURS.opens,
        closes: BUSINESS_HOURS.closes,
      },
    } : {}),
    areaServed: { "@type": "City", name: "Abu Dhabi" },
    sameAs,
  }} />;
}
