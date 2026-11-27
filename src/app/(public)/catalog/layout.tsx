import PageSeo, { BreadcrumbTrail } from "@/components/public/PageSeo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/catalog");

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSeo path="/catalog" />
      {children}
      <BreadcrumbTrail path="/catalog" />
    </>
  );
}
