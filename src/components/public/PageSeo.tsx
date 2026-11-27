import Link from "next/link";
import { absoluteUrl, BUSINESS_ID, publicPages, type PublicPath, SITE_URL } from "@/lib/seo";
import JsonLd from "./JsonLd";

export default function PageSeo({ path }: { path: PublicPath }) {
  const page = publicPages[path];
  const url = absoluteUrl(path);
  const breadcrumb = path !== "/" ? {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: page.label, item: url },
    ],
  } : null;

  return (
    <JsonLd data={{
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": page.schemaType,
          "@id": `${url}#webpage`,
          url,
          name: page.title,
          description: page.description,
          inLanguage: "en-AE",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": BUSINESS_ID },
          ...(breadcrumb ? { breadcrumb: { "@id": breadcrumb["@id"] } } : {}),
          ...(page.schemaType === "CollectionPage" ? { mainEntity: { "@id": `${url}#items` } } : {}),
        },
        ...(breadcrumb ? [breadcrumb] : []),
      ],
    }} />
  );
}

export function BreadcrumbTrail({ path }: { path: Exclude<PublicPath, "/"> }) {
  return (
    <nav aria-label="Breadcrumb" className="border-t border-[#EAE1D0] bg-[#FDFBF7] px-6 py-5 text-sm text-slate-600">
      <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
        <li><Link href="/" className="underline underline-offset-4 hover:text-[#9C7C3E]">Home</Link></li>
        <li aria-hidden="true">/</li>
        <li aria-current="page">{publicPages[path].label}</li>
      </ol>
    </nav>
  );
}
