import { pageMetadata } from "@/lib/seo";
import PageSeo from "@/components/public/PageSeo";
import { getHomeSettings, getClientLogos } from "@/actions/home";
import { getContactSettings } from "@/actions/contact";
import { prisma } from "@/lib/prisma";
import HomeClient from "./HomeClient";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata("/");

export default async function HomePage() {
  // Fetch everything simultaneously for maximum speed
  const [homeSettings, contactSettings, logos, topServices] = await Promise.all([
    getHomeSettings(),
    getContactSettings(),
    getClientLogos(),
    // Pull the top 3 active services for the cards automatically
    prisma.service.findMany({ 
      where: { isActive: true }, 
      orderBy: { createdAt: 'desc' }, 
      take: 3 
    })
  ]);

  return (
    <>
    <PageSeo path="/" />
    <HomeClient 
      homeSettings={homeSettings} 
      contactSettings={contactSettings} 
      logos={logos} 
      services={topServices} 
    />
    </>
  );
}
