import type { ContactSettings } from "@prisma/client";
import FooterClient from "./FooterClient";
import { prisma } from "@/lib/prisma";

export default async function Footer({ settings }: { settings: Promise<ContactSettings> }) {
  const [contactSettings, serviceLinks] = await Promise.all([
    settings,
    prisma.service.findMany({
      where: { isActive: true },
      select: { id: true, title: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  return <FooterClient settings={contactSettings} serviceLinks={serviceLinks} />;
}
