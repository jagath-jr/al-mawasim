import { getContactSettings } from "@/actions/contact";
import FooterClient from "./FooterClient";
import { prisma } from "@/lib/prisma";

export default async function Footer() {
  const [settings, serviceLinks] = await Promise.all([
    getContactSettings(),
    prisma.service.findMany({
      where: { isActive: true },
      select: { id: true, title: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  return <FooterClient settings={settings} serviceLinks={serviceLinks} />;
}
