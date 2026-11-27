import { prisma } from "@/lib/prisma";
import { absoluteUrl, BUSINESS_ID, COMPANY_NAME } from "@/lib/seo";
import JsonLd from "./JsonLd";

export default async function BusinessSeo() {
  // Read the same CMS contact record displayed in the header/footer. Do not
  // publish guessed coordinates, opening hours, prices, or payment methods.
  const settings = await prisma.contactSettings.findUnique({ where: { id: "default" } });
  if (!settings) return null;

  const sameAs = [settings.instagram, settings.facebook, settings.tiktok,
    settings.youtube, settings.linkedin, settings.xUrl].filter((url) => /^https?:\/\//i.test(url));

  return <JsonLd data={{
    "@context": "https://schema.org",
    "@type": "HomeGoodsStore",
    "@id": BUSINESS_ID,
    name: COMPANY_NAME,
    alternateName: "Al Mawasim Decor & Curtains",
    url: absoluteUrl("/"),
    image: absoluteUrl("/og-image.jpg"),
    logo: absoluteUrl("/AL MAWASIM LOGO (1).png"),
    telephone: settings.phone1.trim(),
    email: settings.email.trim(),
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address.trim(),
      addressCountry: "AE",
    },
    areaServed: { "@type": "City", name: "Abu Dhabi" },
    sameAs,
  }} />;
}
