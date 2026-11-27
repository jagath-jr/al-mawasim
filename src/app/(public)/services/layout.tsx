import PageSeo, { BreadcrumbTrail } from "@/components/public/PageSeo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/services");

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSeo path="/services" />
      {children}
      <BreadcrumbTrail path="/services" />
    </>
  );
}
