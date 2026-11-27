import { prisma } from "@/lib/prisma";
import SectorsClient from "./SectorsClient";
import JsonLd from "@/components/public/JsonLd";
import { absoluteUrl, BUSINESS_ID, itemList } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function SectorPage() {
  const sectors = await prisma.sector.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  return <>
    <JsonLd data={itemList("/sectors", sectors.map((sector) => ({
      "@type": "Service",
      "@id": absoluteUrl(`/sectors#sector-${sector.id}`),
      url: absoluteUrl(`/sectors#sector-${sector.id}`),
      name: sector.title,
      description: sector.description,
      image: absoluteUrl(sector.image),
      provider: { "@id": BUSINESS_ID },
      areaServed: { "@type": "City", name: "Abu Dhabi" },
    })))} />
    <SectorsClient sectors={sectors} />
  </>;
}
