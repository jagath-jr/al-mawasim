import { prisma } from "@/lib/prisma";
import ServicesClient from "./ServicesClient";
import JsonLd from "@/components/public/JsonLd";
import { absoluteUrl, BUSINESS_ID, itemList } from "@/lib/seo";
import { getServiceHref } from "@/lib/service-urls";

// Force Next.js to fetch fresh data dynamically (optional but good for a CMS)
export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  // 1. Fetch active services and their sub-cards from PostgreSQL
  const dbServices = await prisma.service.findMany({
    where: { isActive: true },
    include: {
      subCards: true, // Includes the related SubCard records
    },
    orderBy: {
      createdAt: "asc", // Keeps the order consistent
    },
  });

  // 2. Define the hero data (You can also move this to the DB later if you want!)
  const heroData = {
    tagline: "Our Service",
    title: "Curtains, Blinds & Interior Decor Services in Abu Dhabi",
    description: "Premium Curtains, Blinds & Interior Solutions Abu Dhabi",
    backgroundImage: "/services/bg-services.webp",
  };

  const jsonLd = itemList("/services", dbServices.map((service) => ({
        "@type": "Service",
        "@id": absoluteUrl(getServiceHref(service.id)),
        name: service.title,
        description: service.description,
        url: absoluteUrl(getServiceHref(service.id)),
        ...(service.image
          ? { image: absoluteUrl(service.image) }
          : {}),
        provider: { "@id": BUSINESS_ID },
        areaServed: { "@type": "City", name: "Abu Dhabi" },
  })));

  return (
    <>
      <JsonLd data={jsonLd} />
      <ServicesClient heroData={heroData} servicesData={dbServices} />
    </>
  );
}
