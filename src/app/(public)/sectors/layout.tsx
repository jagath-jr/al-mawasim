import PageSeo, { BreadcrumbTrail } from "@/components/public/PageSeo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/sectors");

export default function SectorsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSeo path="/sectors" />
      {children}
      <BreadcrumbTrail path="/sectors" />
    </>
  );
}
