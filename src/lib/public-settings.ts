import "server-only";
import type { AboutSettings, ContactSettings, HomeSettings } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { COMPANY_NAME, DEFAULT_BUSINESS_CONTACT } from "@/lib/business-info";

// Public rendering must not initialize missing rows. The CMS uses explicit
// contact defaults instead of relying on legacy database column defaults.
const defaultHomeSettings = {
  id: "default",
  heroImage: "/herobg-img.webp",
  heroTitle: "Premium Curtains & Blinds in Abu Dhabi",
  heroSubtitle: "AL MAWASIM DECOR & CURTAINS provides custom curtains...",
  aboutImage1: "/home/home-Our-Specialize-01.webp",
  aboutImage2: "/home/home-Our-Specialize-02.webp",
  aboutTitle: "Trusted Curtains & Interior Decor Company in Abu Dhabi",
  aboutDescription: "AL MAWASIM DECOR & CURTAINS specializes in premium...",
  statsProjects: 500,
  statsSatisfaction: 100,
  updatedAt: new Date(0),
} satisfies HomeSettings;

export async function getHomeSettings() {
  return (await prisma.homeSettings.findUnique({ where: { id: "default" } })) ?? defaultHomeSettings;
}

const defaultAboutSettings = {
  id: "default",
  heroImage: "/about-us/aboutus-bg-img.webp",
  heroTitle: "About Us",
  heroSubtitle: "Premium Curtains, Blinds & Interior Solutions Abu Dhabi",
  welcomeBadge: "Welcome",
  welcomeTitle: "Professional Curtains, Flooring & Wallpaper Services in Abu Dhabi",
  welcomeText: `Welcome to ${COMPANY_NAME}...`,
  gridImage1: "/about-us/aboutus-Welcome-img01.webp",
  gridImage2: "/about-us/aboutus-Welcome-img02.webp",
  statsProjects: 500,
  statsSatisfaction: 100,
  reasonsBadge: "Top 6 Reasons",
  reasonsTitle: "Why Choose Us",
  reasonsText: "Whether you are looking for custom curtains, roller blinds...",
  servicesBadge: "Services Process",
  servicesTitle: "Industries We Serve in Abu Dhabi",
  servicesText: "AL MAWASIM DECOR & CURTAINS provides custom curtains...",
  servicesImage: "/about-us/aboutl-us-services.png",
  updatedAt: new Date(0),
} satisfies AboutSettings;

export async function getAboutSettings() {
  return (await prisma.aboutSettings.findUnique({ where: { id: "default" } })) ?? defaultAboutSettings;
}

export const contactSettingsDefaults = {
  id: "default",
  heroImage: "/contact/bg-contact.webp",
  officeImage: "/contact/leftcontact.webp",
  formTitle: "Need Curtains, Blinds & Flooring Solutions in Abu Dhabi?",
  formText: "AL MAWASIM DECOR & CURTAINS provides custom curtains...",
  ...DEFAULT_BUSINESS_CONTACT,
  footerText: "AL MAWASIM DECOR & CURTAINS provides custom curtains, roller blinds, zebra blinds, vertical blinds, Venetian blinds, motorized curtains, SPC flooring, laminate flooring, wallpaper installation, and sofa upholstery services across Abu Dhabi, UAE.",
  instagram: "https://www.instagram.com/almawasimdecore_curtains",
  facebook: "https://www.facebook.com/share/1E6L4Dd9i8/",
  tiktok: "https://www.tiktok.com/@almawasimdecore_curtains",
  youtube: "https://youtube.com/@almawasimdecoreandcurtains-llc",
  linkedin: "https://www.linkedin.com/in/almawasim-curtains-7737b5394",
  xUrl: "https://x.com/almawasim7737",
} satisfies Omit<ContactSettings, "updatedAt">;

const defaultContactSettings = { ...contactSettingsDefaults, updatedAt: new Date(0) };

export async function getContactSettings() {
  return (await prisma.contactSettings.findUnique({ where: { id: contactSettingsDefaults.id } })) ?? defaultContactSettings;
}

export async function getClientLogos() {
  return prisma.clientLogo.findMany({ orderBy: { order: "asc" } });
}
