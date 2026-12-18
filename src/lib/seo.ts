import type { Metadata } from "next";

export const SITE_URL = "https://almawasim.ae";
export { COMPANY_NAME } from "./business-info";
export const SITE_NAME = "Al Mawasim Decor & Curtains";
export const BUSINESS_ID = `${SITE_URL}/#store`;
export const SOCIAL_PREVIEW_PATH = "/og-image-v2.jpg";

export const publicPages = {
  "/": {
    label: "Home",
    title: "Curtains & Blinds Shop in Abu Dhabi",
    description: "Custom curtains, blinds, flooring, wallpaper and upholstery across Abu Dhabi. Visit our MBZ City showroom or request a free quote with Al Mawasim.",
    schemaType: "WebPage",
  },
  "/about": {
    label: "About Us",
    title: "About Our Interior Decor Company in Abu Dhabi",
    description: "Learn about Al Mawasim Decor & Curtains, providing custom curtains, blinds, flooring, wallpaper and interior furnishing solutions in Abu Dhabi.",
    schemaType: "AboutPage",
  },
  "/services": {
    label: "Services",
    title: "Curtains & Interior Decoration Services Abu Dhabi",
    description: "Explore custom curtains, motorized blinds, wallpaper installation, flooring, sofa upholstery and storage solutions for homes and businesses in Abu Dhabi.",
    schemaType: "CollectionPage",
  },
  "/gallery": {
    label: "Gallery",
    title: "Curtain, Blinds & Interior Decor Gallery Abu Dhabi",
    description: "Browse Al Mawasim's gallery of curtain, blinds, wallpaper and interior decor designs. Find inspiration for homes, villas and offices in Abu Dhabi.",
    schemaType: "CollectionPage",
  },
  "/projects": {
    label: "Projects",
    title: "Curtains & Interior Decor Projects in Abu Dhabi",
    description: "Explore Al Mawasim's interior decor project portfolio, featuring curtains, blinds and furnishing solutions for residential and commercial spaces.",
    schemaType: "CollectionPage",
  },
  "/sectors": {
    label: "Sectors",
    title: "Residential & Commercial Interior Solutions Abu Dhabi",
    description: "Discover curtains, blinds, flooring and interior furnishing solutions for homes, offices, hotels, retail and other sectors served by Al Mawasim in Abu Dhabi.",
    schemaType: "CollectionPage",
  },
  "/catalog": {
    label: "Catalog",
    title: "Curtain, Flooring & Wallcovering Catalogs Abu Dhabi",
    description: "Browse Al Mawasim's PDF catalogs for curtain fabrics, SPC, LVT and laminate flooring, and wallcoverings. Explore collections available in Abu Dhabi.",
    schemaType: "CollectionPage",
  },
  "/contact": {
    label: "Contact",
    title: "Contact Our Curtain & Blinds Shop in Abu Dhabi",
    description: "Contact Al Mawasim Decor & Curtains in Abu Dhabi for custom curtains, blinds, flooring and wallpaper. Find our office details and request a quote.",
    schemaType: "ContactPage",
  },
  "/privacy-policy": {
    label: "Privacy Policy",
    title: "Privacy Policy",
    description: "How Al Mawasim Decor & Curtains handles website inquiries, analytics, administrator sessions and Google Drive catalog uploads, storage and sharing.",
    schemaType: "WebPage",
  },
} as const;

export type PublicPath = keyof typeof publicPages;

export function absoluteUrl(path: string): string {
  return new URL(path, `${SITE_URL}/`).href;
}

export function pageMetadata(path: PublicPath): Metadata {
  const page = publicPages[path];
  const title = `${page.title} | Al Mawasim`;
  const image = {
    url: absoluteUrl(SOCIAL_PREVIEW_PATH),
    width: 1200,
    height: 630,
    alt: "Al Mawasim Decor & Curtains in Abu Dhabi",
  };

  return {
    title: { absolute: title },
    description: page.description,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: {
      title,
      description: page.description,
      url: absoluteUrl(path),
      siteName: SITE_NAME,
      locale: "en_AE",
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: page.description,
      images: [image],
    },
  };
}

export function itemList(path: PublicPath, items: Record<string, unknown>[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${absoluteUrl(path)}#items`,
    name: publicPages[path].title,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item,
    })),
  };
}
